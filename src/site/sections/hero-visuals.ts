/**
 * THƯ VIỆN HÌNH 3D BÊN PHẢI HERO
 * Cài đặt "Hình bên phải" của khối "Hero có ảnh". Mỗi lựa chọn là một cảnh three.js
 * trong src/components/three/HeroScene.tsx (trừ "image" = ảnh phẳng như cũ).
 * "Ảnh chính" của khối được dùng làm màn hình thiết bị / tấm ảnh trong cảnh (usesImage).
 *
 * Thêm cảnh mới: thêm một dòng ở đây + một component cảnh trong HeroScene.tsx (SCENES).
 * Lựa chọn đầu tiên là mặc định (khối cũ chưa có cài đặt này dùng nó).
 */
export const HERO_VISUALS = [
  { value: "image", label: "Ảnh phẳng", description: "Ảnh tải lên, hiển thị như thường. Dùng được mọi hiệu ứng ở mục Hiệu ứng.", usesImage: true },
  { value: "phone", label: "Điện thoại 3D", description: "Mô hình điện thoại xoay nhẹ theo chuột. Ảnh chính hiển thị trên màn hình (nên dùng ảnh dọc 9:19).", usesImage: true },
  { value: "laptop", label: "Laptop 3D", description: "Laptop mở nắp khi trang tải xong. Ảnh chính hiển thị trên màn hình (nên dùng ảnh ngang 16:10).", usesImage: true },
  { value: "card", label: "Ảnh nổi 3D", description: "Ảnh thành tấm thẻ dày lơ lửng, nghiêng theo chuột, phía sau có các khối màu nhấn trôi theo chiều sâu.", usesImage: true },
  { value: "rings", label: "Vòng quỹ đạo", description: "Ảnh ở giữa, ba vòng kim loại màu nhấn xoay quanh. Hợp ảnh sản phẩm nền trong.", usesImage: true },
  { value: "orb", label: "Khối cầu biến dạng", description: "Khối cầu bóng màu nhấn, bề mặt gợn chuyển động liên tục. Không dùng ảnh.", usesImage: false },
  { value: "wave", label: "Sóng hạt", description: "Mặt sóng hàng nghìn hạt sáng màu nhấn, gợn theo thời gian. Không dùng ảnh, hợp làm nền.", usesImage: false },
] as const;

export type HeroVisualValue = (typeof HERO_VISUALS)[number]["value"];
export type HeroSceneName = Exclude<HeroVisualValue, "image">;

export const heroVisualOptions = () => HERO_VISUALS.map(({ value, label, description }) => ({ value, label, description }));
