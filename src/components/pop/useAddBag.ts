"use client";

import type { ProductView } from "@/lib/products";
import { useCart, type NewLine } from "@/lib/cart-store";
import { crunch, flyToCart } from "./fx";

/** Gói mặc định để thêm nhanh: gói nhỏ nhất còn hàng */
export function quickVariant(p: ProductView) {
  return [...p.variants].sort((a, b) => a.sizeMl - b.sizeMl).find((v) => v.stock > 0) ?? null;
}

export function lineOf(p: ProductView, variant: ProductView["variants"][number], quantity = 1, pack: string | null = null): NewLine {
  return { variantId: variant.id, slug: p.slug, name: p.name, shape: p.shape, tint: p.tint, imageId: p.imageId, sizeMl: variant.sizeMl, price: variant.price, quantity, engraving: null, giftWrap: false, pack };
}

/** Thêm nhanh một gói vào giỏ, kèm hiệu ứng bay + tiếng giòn. Trả về false nếu hết hàng. */
export function useAddBag() {
  const { add } = useCart();
  return (p: ProductView, from: Element | null) => {
    const v = quickVariant(p);
    if (!v) return false;
    add(lineOf(p, v));
    flyToCart(from);
    crunch();
    return true;
  };
}
