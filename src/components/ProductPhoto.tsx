/**
 * Ảnh sản phẩm (ảnh tải lên trong admin, phục vụ ở /media/<id>).
 * Chưa có ảnh → khung trống ghi "Chưa có ảnh" (không còn hình tự vẽ).
 * Dùng được ở cả server và client component.
 */
export function ProductPhoto({ imageId, name, className = "", fit = "cover", eager = false }: { imageId?: string | null; name: string; className?: string; fit?: "cover" | "contain"; eager?: boolean }) {
  if (!imageId) {
    return (
      <div role="img" aria-label={name} className={`flex items-center justify-center bg-black/10 text-center text-[11px] uppercase tracking-[0.2em] opacity-70 ${className}`}>
        Chưa có ảnh
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/media/${imageId}`}
      alt={name}
      draggable={false}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={`${fit === "cover" ? "object-cover" : "object-contain"} ${className}`}
    />
  );
}
