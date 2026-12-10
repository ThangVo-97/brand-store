/**
 * THƯ VIỆN CHUYỂN ĐỘNG CỦA HÌNH BÊN PHẢI HERO
 * Cài đặt "Chuyển động hình" của khối "Hero có ảnh", dùng chung cho ảnh phẳng và cảnh 3D:
 *  - ảnh phẳng: CSS trong globals.css (mục "Chuyển động hình hero", data-hm) + JS ở HeroMotion.tsx (chuột, cuộn)
 *  - cảnh 3D: component Motion trong src/components/three/HeroScene.tsx
 * (Cách chữ và tiêu đề xuất hiện là cài đặt riêng: ./hero-animations.ts.)
 *
 * Lựa chọn đầu tiên là mặc định (khối cũ chưa có cài đặt này dùng nó).
 */
export const HERO_MOTIONS = [
  { value: "auto", label: "Mặc định", description: "Cảnh 3D: lơ lửng nhẹ và nghiêng theo chuột. Ảnh phẳng: đứng yên." },
  { value: "float", label: "Lơ lửng", description: "Bồng bềnh lên xuống chậm rãi. Ảnh phẳng có thêm quầng sáng màu nhấn phía sau." },
  { value: "pointer", label: "Nghiêng theo chuột", description: "Nghiêng 3D theo vị trí con trỏ (máy tính). Trên điện thoại đứng yên." },
  { value: "spin", label: "Xoay vòng", description: "Cảnh 3D xoay tròn 360° liên tục như bàn trưng bày. Ảnh phẳng xoay qua lại." },
  { value: "swing", label: "Đung đưa", description: "Lắc nhẹ sang trái, sang phải theo nhịp đều." },
  { value: "scroll", label: "Xoay theo cuộn trang", description: "Cuộn xuống thì hình xoay và trôi theo, cuộn lên thì quay lại." },
  { value: "zoom", label: "Phóng dần vào", description: "Hình từ xa tiến lại gần trong vài giây khi trang mở (ảnh phẳng: phóng chậm kiểu Ken Burns)." },
  { value: "still", label: "Đứng yên", description: "Không chuyển động." },
] as const;

export type HeroMotionValue = (typeof HERO_MOTIONS)[number]["value"];

export const heroMotionOptions = () => HERO_MOTIONS.map(({ value, label, description }) => ({ value, label, description }));

/** "Hiệu ứng" cũ có cả chuyển động ảnh → nay chuyển sang "Chuyển động hình" */
export const LEGACY_IMAGE_EFFECTS: Record<string, HeroMotionValue> = { zoom: "zoom", float: "float", tilt: "pointer", parallax: "scroll" };
