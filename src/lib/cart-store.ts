"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SHOP } from "./config";
import { SITE_KEY } from "@/site/site-key";
import { useBrand } from "@/site/BrandProvider";

export type CartLine = {
  /** variantId + engraving + gift (+ combo) → một dòng riêng */
  key: string;
  variantId: string;
  slug: string;
  name: string;
  shape: string;
  tint: string;
  /** Ảnh sản phẩm (snack: ảnh gói), rỗng → vẽ theo màu */
  imageId?: string | null;
  /** Dung tích / khối lượng (ml hoặc g tuỳ cửa hàng) */
  sizeMl: number;
  /** Giá hiển thị; server luôn tính lại từ database khi đặt hàng */
  price: number;
  quantity: number;
  engraving: string | null;
  giftWrap: boolean;
  /** Thuộc combo nào (cùng giá trị = cùng combo). Dòng combo không sửa số lượng, xoá là xoá cả combo. */
  pack?: string | null;
};

export type NewLine = Omit<CartLine, "key">;
export type Bundle = { qty: number; discount: number };

type CartState = {
  /** Mỗi cửa hàng một giỏ riêng, theo id cửa hàng */
  carts: Record<string, CartLine[]>;
  add: (store: string, line: NewLine) => void;
  addPack: (store: string, lines: NewLine[]) => void;
  setQuantity: (store: string, key: string, quantity: number) => void;
  remove: (store: string, key: string) => void;
  clear: (store: string) => void;
};

const lineKey = (l: Pick<CartLine, "variantId" | "engraving" | "giftWrap" | "pack">) =>
  `${l.variantId}|${l.engraving ?? ""}|${l.giftWrap ? 1 : 0}${l.pack ? `|${l.pack}` : ""}`;

const EMPTY: CartLine[] = [];

export const useCartStore = create<CartState>()(
  persist(
    (set) => {
      const update = (store: string, fn: (lines: CartLine[]) => CartLine[]) =>
        set((state) => ({ carts: { ...state.carts, [store]: fn(state.carts[store] ?? []) } }));
      return {
        carts: {},
        add: (store, line) =>
          update(store, (lines) => {
            const key = lineKey(line);
            const existing = lines.find((l) => l.key === key);
            if (existing) return lines.map((l) => (l.key === key ? { ...l, quantity: Math.min(SHOP.maxQtyPerLine, l.quantity + line.quantity) } : l));
            return [...lines, { ...line, key }];
          }),
        addPack: (store, items) =>
          update(store, (lines) => {
            const merged = new Map<string, CartLine>();
            for (const item of items) {
              const key = lineKey(item);
              const prev = merged.get(key);
              merged.set(key, prev ? { ...prev, quantity: prev.quantity + item.quantity } : { ...item, key });
            }
            return [...lines, ...merged.values()];
          }),
        setQuantity: (store, key, quantity) =>
          update(store, (lines) => lines.map((l) => (l.key === key && !l.pack ? { ...l, quantity: Math.max(1, Math.min(SHOP.maxQtyPerLine, quantity)) } : l))),
        remove: (store, key) =>
          update(store, (lines) => {
            const pack = lines.find((l) => l.key === key)?.pack;
            return lines.filter((l) => (pack ? l.pack !== pack : l.key !== key));
          }),
        clear: (store) => update(store, () => []),
      };
    },
    {
      name: `${SITE_KEY}-cart`,
      version: 2,
      // v1: một giỏ duy nhất → giỏ của cửa hàng chính
      migrate: (persisted, version) => {
        if (version < 2) {
          const old = (persisted as { lines?: CartLine[] } | null)?.lines ?? [];
          return { carts: { default: old } } as unknown as CartState;
        }
        return persisted as CartState;
      },
    },
  ),
);

/** Giỏ của cửa hàng đang xem (lấy id cửa hàng từ BrandProvider) */
export function useCart() {
  const { storeId } = useBrand();
  const lines = useCartStore((s) => s.carts[storeId] ?? EMPTY);
  const api = useCartStore.getState();
  return {
    lines,
    add: (line: NewLine) => api.add(storeId, line),
    addPack: (items: NewLine[]) => api.addPack(storeId, items),
    setQuantity: (key: string, q: number) => api.setQuantity(storeId, key, q),
    remove: (key: string) => api.remove(storeId, key),
    clear: () => api.clear(storeId),
  };
}

/** Số combo hợp lệ: mỗi nhóm cùng `pack` đủ đúng bundle.qty sản phẩm. Server kiểm lại y như vậy. */
export function countPacks(lines: Pick<CartLine, "pack" | "quantity">[], bundle: Bundle) {
  const sizes = new Map<string, number>();
  for (const l of lines) if (l.pack) sizes.set(l.pack, (sizes.get(l.pack) ?? 0) + l.quantity);
  return [...sizes.values()].filter((n) => n === bundle.qty).length;
}

export function cartTotals(lines: CartLine[], bundle: Bundle = { qty: 3, discount: 0 }) {
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
  const giftFee = lines.reduce((sum, l) => sum + (l.giftWrap ? SHOP.giftWrapFee * l.quantity : 0), 0);
  const discount = Math.min(subtotal, countPacks(lines, bundle) * bundle.discount);
  const merchandise = subtotal - discount;
  const shipping = lines.length === 0 || merchandise >= SHOP.freeShippingFrom ? 0 : SHOP.shippingFee;
  const count = lines.reduce((sum, l) => sum + l.quantity, 0);
  return { subtotal, giftFee, discount, shipping, total: merchandise + giftFee + shipping, count };
}
