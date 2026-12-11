"use client";

import { createContext, useContext } from "react";

/** Phần thông tin thương hiệu + cửa hàng mà component phía client cần (đã chọn theo ngôn ngữ) */
export type ClientBrand = {
  name: string;
  wordmark: string;
  productLine: string;
  collectionName: string;
  fonts: { display: string; sans: string };
  /** Cửa hàng đang xem: giỏ hàng riêng, link gốc ("/vi" hoặc "/snack/vi") */
  storeId: string;
  base: string;
  catalog: "PERFUME" | "SNACK";
  /** "ml" hoặc "g" */
  unit: string;
  bundle: { qty: number; discount: number };
};

const BrandContext = createContext<ClientBrand | null>(null);

export function BrandProvider({ value, children }: { value: ClientBrand; children: React.ReactNode }) {
  return <BrandContext.Provider value={value}>{children}</BrandContext.Provider>;
}

export function useBrand() {
  const v = useContext(BrandContext);
  if (!v) throw new Error("useBrand must be used inside <BrandProvider>");
  return v;
}
