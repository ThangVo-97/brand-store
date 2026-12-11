/** Hằng số dùng chung giữa trang chi tiết sản phẩm và các chỗ "bay" tới nó (không có JSX để import ở đâu cũng được) */

/** Nơi khác ghi slug vào đây trước khi chuyển trang → trang chi tiết biết là "bay tới" (ảnh đã nằm sẵn đúng chỗ) */
export const FROM_HERO_KEY = "snack-from-hero";
/** Lớp ảnh bay (gắn vào body, trang chi tiết gỡ khi đã vẽ xong) */
export const FLY_OVERLAY_ID = "product-fly";
/** Viền ảnh tròn (px) */
export const CIRCLE_BORDER = 16;

/** Vị trí + cỡ ảnh tròn của trang chi tiết (CSS) – desktop: tâm 66vw · 52vh; mobile: 50vw · 33vh */
export const CIRCLE = {
  desk: { cx: "66vw", cy: "52vh", d: "min(64vh, 38vw)" },
  mob: { cx: "50vw", cy: "33vh", d: "min(42vh, 70vw)" },
};

/** Cùng vị trí đó tính ra pixel (cho hiệu ứng bay) */
export function circleRect() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const desk = w >= 768;
  const size = desk ? Math.min(0.64 * h, 0.38 * w) : Math.min(0.42 * h, 0.7 * w);
  const cx = desk ? 0.66 * w : 0.5 * w;
  const cy = desk ? 0.52 * h : 0.33 * h;
  return { left: cx - size / 2, top: cy - size / 2, size };
}
