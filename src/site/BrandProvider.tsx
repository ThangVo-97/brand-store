"use client";

import { createContext, useContext } from "react";

/** Phần thông tin thương hiệu mà component phía client cần (đã chọn theo ngôn ngữ) */
export type ClientBrand = {
  name: string;
  wordmark: string;
  productLine: string;
  collectionName: string;
  fonts: { display: string; sans: string };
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
