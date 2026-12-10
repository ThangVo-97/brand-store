/**
 * THƯ VIỆN HIỆU ỨNG XUẤT HIỆN CỦA HERO (chữ, tiêu đề)
 * Chỉ khối hero có hiệu ứng tuỳ chọn; các khối khác giữ hiệu ứng hiện dần mặc định.
 * Mỗi hiệu ứng là một giá trị `data-ha` trên khối hero, CSS ở globals.css (mục "Hiệu ứng hero").
 * Chuyển động của hình bên phải là cài đặt riêng: ./hero-motions.ts.
 *
 * Thêm hiệu ứng mới: thêm một dòng ở đây + CSS tương ứng.
 * Hiệu ứng đầu tiên là mặc định (khối cũ chưa chọn hiệu ứng sẽ dùng nó).
 */
export const HERO_ANIMATIONS = [
  { value: "rise", label: "Hiện dần", description: "Chữ và hình lần lượt trượt nhẹ từ dưới lên. Nhẹ nhàng, hợp mọi trang." },
  { value: "words", label: "Chữ hiện từng từ", description: "Tiêu đề hiện từng từ một, mờ sang rõ. Hợp với tiêu đề ngắn, mạnh." },
  { value: "reveal", label: "Màn che mở ra", description: "Tiêu đề trồi lên từ sau một đường che, hình mở dần từ trái sang phải. Cảm giác ra mắt sản phẩm." },
  { value: "none", label: "Không hiệu ứng", description: "Hiện ngay, không chuyển động." },
] as const;

export type HeroAnimationValue = (typeof HERO_ANIMATIONS)[number]["value"];

export const heroAnimationOptions = () => HERO_ANIMATIONS.map(({ value, label, description }) => ({ value, label, description }));
