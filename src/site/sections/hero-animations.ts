/**
 * THƯ VIỆN HIỆU ỨNG HERO
 * Chỉ khối hero có hiệu ứng tuỳ chọn; các khối khác giữ hiệu ứng hiện dần mặc định.
 * Mỗi hiệu ứng là một giá trị `data-ha` trên khối hero. Phần chạy bằng CSS nằm trong
 * globals.css (mục "Hiệu ứng hero"), phần cần JS (nghiêng theo chuột, cuộn) nằm ở
 * src/components/hero/HeroMotion.tsx.
 *
 * Thêm hiệu ứng mới: thêm một dòng ở đây + CSS/JS tương ứng.
 * Hiệu ứng đầu tiên là mặc định (khối cũ chưa chọn hiệu ứng sẽ dùng nó).
 */
export type HeroAnimation = {
  value: string;
  label: string;
  description: string;
  /** Hiệu ứng cần ảnh (khối hero 3D không có ảnh nên không dùng được) */
  needsImage?: boolean;
};

export const HERO_ANIMATIONS = [
  { value: "rise", label: "Hiện dần", description: "Chữ và ảnh lần lượt trượt nhẹ từ dưới lên. Nhẹ nhàng, hợp mọi trang." },
  { value: "words", label: "Chữ hiện từng từ", description: "Tiêu đề hiện từng từ một, mờ sang rõ. Hợp với tiêu đề ngắn, mạnh." },
  { value: "reveal", label: "Màn che mở ra", description: "Tiêu đề trồi lên từ sau một đường che, ảnh mở dần từ trái sang phải. Cảm giác ra mắt sản phẩm." },
  { value: "zoom", label: "Ảnh phóng chậm", description: "Ảnh từ từ thu nhỏ về đúng khung trong vài giây (Ken Burns). Đẹp nhất khi ảnh làm nền.", needsImage: true },
  { value: "float", label: "Ảnh lơ lửng", description: "Ảnh sản phẩm bồng bềnh lên xuống, phía sau có quầng sáng màu nhấn. Hợp ảnh nền trong (PNG/WEBP).", needsImage: true },
  { value: "tilt", label: "Nghiêng theo chuột", description: "Ảnh nghiêng 3D theo vị trí con trỏ (máy tính), trên điện thoại đứng yên.", needsImage: true },
  { value: "parallax", label: "Chiều sâu khi cuộn", description: "Khi cuộn xuống, ảnh trôi chậm hơn chữ và chữ mờ dần, tạo cảm giác có chiều sâu.", needsImage: true },
  { value: "none", label: "Không hiệu ứng", description: "Hiện ngay, không chuyển động." },
] as const satisfies readonly HeroAnimation[];

export type HeroAnimationValue = (typeof HERO_ANIMATIONS)[number]["value"];

export const heroAnimationOptions = (opts: { withImage: boolean }) =>
  HERO_ANIMATIONS.filter((a) => opts.withImage || !("needsImage" in a && a.needsImage)).map((a) => ({ value: a.value, label: a.label, description: a.description }));
