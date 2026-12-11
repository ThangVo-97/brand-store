import { ProductPhoto } from "./ProductPhoto";

/** Ảnh nhỏ của sản phẩm trong giỏ hàng / thanh toán */
export function ProductThumb({ name, imageId, className }: { slug?: string; shape?: string; tint?: string; name: string; imageId?: string | null; className?: string }) {
  return <ProductPhoto imageId={imageId} name={name} className={className} />;
}
