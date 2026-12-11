import type { BrandSettings } from "../brand-schema";
import type { SectionData } from "../sections/library";
import { getDef, type SectionType } from "../sections/library";
import type { PresetProduct } from "./index";

/**
 * Bộ mẫu "Giòn" – snack khoai tây (thương hiệu giả định, dùng cho cửa hàng thứ 2).
 * Giao diện kiểu pop: nền kem, chữ đen đậm, màu nhấn đỏ, mỗi vị một màu gói.
 */
const name = "Giòn";

export const snackBrand: BrandSettings = {
  name,
  wordmark: "GIÒN",
  orderPrefix: "GN",
  /** Với cửa hàng snack: dòng chữ chạy rất to ở chân trang */
  productLine: "Giòn rụm — Snack khoai tây",
  fonts: { display: "Bricolage Grotesque", sans: "Be Vietnam Pro" },
  colors: {
    ink: "#f4efe6",
    ink2: "#ebe4d6",
    ink3: "#ded5c4",
    ink4: "#cfc4b0",
    ivory: "#17110d",
    sand: "#3d342c",
    smoke: "#62574c",
    ash: "#7a6f62",
    umber: "#3d342c",
    accent: "#e3261d",
    accentLight: "#c41d15",
    accentDark: "#8f130d",
  },
  contact: { phone: "", email: "", zalo: "", address: "" },
  vi: {
    metaTitle: `${name} – Snack khoai tây cắt mỏng, rắc vị thật đậm`,
    metaDescription: "Snack khoai tây Đà Lạt cắt mỏng 1,4 mm, chín vị từ muối biển tới ớt cay xé lưỡi. Tự chọn combo 3 gói giá tốt, giao toàn quốc.",
    collectionName: "Các vị",
    newsletterText: "Vị giới hạn và lời mời nếm thử, gửi thẳng vào hộp thư.",
    copyright: `© ${name} — dự án demo, thương hiệu giả định`,
  },
  en: {
    metaTitle: `${name} – Paper-thin potato chips, seasoned loud`,
    metaDescription: "Da Lat potato chips cut 1.4 mm thin, in nine flavors from sea salt to fiery chili. Build a 3-bag bundle and save. Nationwide delivery.",
    collectionName: "Flavors",
    newsletterText: "Limited drops and taste-test invites, straight to your inbox.",
    copyright: `© ${name} — demo project, fictional brand`,
  },
};

export const snackBundle = { qty: 3, discount: 6_000 };

/** Khối mặc định của thư viện, có thể ghi đè anchor/nhãn menu */
function block(type: SectionType, nav?: { vi: string; en: string }, patch?: Partial<SectionData["content"]>): SectionData {
  const def = getDef(type);
  return {
    type,
    enabled: true,
    anchor: def.defaultAnchor ?? "",
    navLabelVi: nav?.vi ?? "",
    navLabelEn: nav?.en ?? "",
    content: { ...structuredClone(def.defaults), ...patch },
  };
}

export const snackSections: SectionData[] = [
  block("snackIntro"),
  block("snackHero"),
  block("snackStory", { vi: "Bên trong", en: "Inside" }),
  block("snackBurst"),
  block("snackGrid", { vi: "Các vị", en: "Flavors" }),
  block("snackPack", { vi: "Combo", en: "Bundle" }),
  block("snackRack", { vi: "Kệ vị", en: "The rack" }),
  {
    type: "faq",
    enabled: true,
    anchor: "faq",
    navLabelVi: "Hỏi đáp",
    navLabelEn: "Q&A",
    content: {
      settings: { tone: "dark", layout: "split" },
      vi: {
        eyebrow: "",
        title: "Hỏi & đáp",
        items: [
          { question: "Khoai được làm từ khoai tây thật không?", answer: "Có. 100% khoai tây Đà Lạt, cắt lát rồi chiên, không dùng bột khoai ép khuôn." },
          { question: "Nên thử vị nào trước?", answer: "Muối Biển nếu bạn thích vị nguyên bản, Ớt Cay Xé Lưỡi nếu bạn thích thử thách. Không chắc thì chọn combo 3 gói." },
          { question: "Mở gói rồi giữ giòn thế nào?", answer: "Gấp miệng gói, kẹp lại và để nơi khô mát. Ngon nhất trong 2 ngày sau khi mở." },
          { question: "Thông tin dị ứng ở đâu?", answer: "Mặt sau mỗi gói có đầy đủ thành phần và cảnh báo dị ứng (sữa, đậu nành, hải sản tuỳ vị)." },
          { question: "Combo 3 gói tính giá thế nào?", answer: "Chọn đủ 3 gói bất kỳ ở mục Combo, giỏ hàng tự trừ tiền giảm cho mỗi combo." },
        ],
      },
      en: {
        eyebrow: "",
        title: "Q&A",
        items: [
          { question: "Are the chips made from real potatoes?", answer: "Yes. 100% Da Lat potatoes, sliced and fried. No pressed potato flakes." },
          { question: "Which flavor should I try first?", answer: "Sea Salt for the classic, Fiery Chili for a challenge. Not sure? Build a 3-bag bundle." },
          { question: "How do I keep an open bag crunchy?", answer: "Fold the top, clip it and keep it somewhere cool and dry. Best within 2 days of opening." },
          { question: "Where can I find allergen information?", answer: "The back of every bag lists ingredients and allergens (milk, soy, shellfish depending on flavor)." },
          { question: "How does the 3-bag bundle work?", answer: "Pick any 3 bags in the Bundle section and the basket takes the discount off each bundle." },
        ],
      },
    },
  },
  block("snackNewsletter"),
];

const pyramid = { top: { vi: "", en: "" }, heart: { vi: "", en: "" }, base: { vi: "", en: "" } };
const sizes = (stock = 80) => [
  { size: 52, price: 15_000, stock },
  { size: 150, price: 35_000, stock: Math.round(stock / 2) },
];
const flavor = (slug: string, n: string, tint: string, notesVi: string, notesEn: string, taglineVi: string, taglineEn: string, descriptionVi: string, descriptionEn: string): PresetProduct => ({
  slug,
  name: n,
  shape: "RECT",
  mood: "WARM",
  tint,
  notesVi,
  notesEn,
  taglineVi,
  taglineEn,
  descriptionVi,
  descriptionEn,
  pyramid,
  variants: sizes(),
});

/** 9 vị mẫu: tên, màu gói, giá 52 g / 150 g */
export const snackProducts: PresetProduct[] = [
  flavor("ot-cay", "Ớt Cay Xé Lưỡi", "#d7261e", "Ớt hiểm · Tỏi · Chanh", "Bird's eye chili · Garlic · Lime", "Cay tới giọt mồ hôi cuối cùng.", "Hot to the very last drop of sweat.", "Ớt hiểm sấy khô xay mịn, thêm tỏi phi và chút chanh để vị cay sáng chứ không gắt.", "Dried bird's eye chili, fried garlic and a squeeze of lime, so the heat is bright, not harsh."),
  flavor("muoi-bien", "Muối Biển", "#f2c230", "Muối biển · Khoai nguyên vị", "Sea salt · Pure potato", "Nguyên bản, không cần gì thêm.", "The classic. Nothing else needed.", "Chỉ khoai tây, dầu và muối biển Cà Ná. Đơn giản để vị khoai tự nói.", "Just potatoes, oil and Ca Na sea salt. Simple, so the potato does the talking."),
  flavor("kem-chua-hanh", "Kem Chua Hành", "#2e9e4f", "Kem chua · Hành lá", "Sour cream · Green onion", "Béo, chua nhẹ, thơm hành.", "Creamy, tangy, oniony.", "Bột kem chua và hành lá sấy, béo vừa đủ để ăn hết gói lúc nào không hay.", "Sour cream powder and dried green onion, just rich enough to finish the bag without noticing."),
  flavor("pho-mai", "Phô Mai Cheddar", "#f08a24", "Cheddar · Bơ", "Cheddar · Butter", "Phô mai đậm, mằn mặn.", "Bold, salty cheese.", "Cheddar ủ lâu xay bột, thêm chút bơ cho vị tròn và đậm.", "Aged cheddar powder with a touch of butter for a round, bold flavor."),
  flavor("bbq-khoi", "BBQ Khói", "#7b2f1d", "Ớt xông khói · Mật mía", "Smoked paprika · Molasses", "Ngọt khói như bếp than.", "Sweet smoke, like a charcoal grill.", "Ớt paprika xông khói và mật mía, ngọt nhẹ rồi khói đọng lại.", "Smoked paprika and molasses: a little sweet up front, then the smoke lingers."),
  flavor("muoi-tieu-chanh", "Muối Tiêu Chanh", "#2f7fd6", "Tiêu đen · Chanh · Muối", "Black pepper · Lime · Salt", "Vị chấm quen của người Việt.", "The Vietnamese dipping classic.", "Tiêu đen Phú Quốc, vỏ chanh và muối hạt, như chén muối tiêu chanh đặt cạnh đĩa.", "Phu Quoc black pepper, lime zest and coarse salt, like the dipping dish next to every plate."),
  flavor("rong-bien", "Rong Biển", "#1f5d3a", "Rong biển · Mè rang", "Seaweed · Toasted sesame", "Mặn mòi vị biển.", "A salty breath of sea.", "Rong biển nướng vụn và mè rang, thơm ngậy mùi biển.", "Toasted seaweed flakes and roasted sesame, nutty and briny."),
  flavor("tom-cay", "Tôm Cay", "#e0573a", "Tôm khô · Sa tế", "Dried shrimp · Chili oil", "Ngọt tôm, cay sa tế.", "Sweet shrimp, chili-oil heat.", "Tôm khô giã nhỏ và sa tế, vị ngọt hải sản đi trước, cay theo sau.", "Pounded dried shrimp and chili oil: seafood sweetness first, heat right after."),
  flavor("du-vi", "Đủ Vị", "#6b2fa3", "Giấm · Hành · Cà chua · Ớt", "Vinegar · Onion · Tomato · Chili", "Mỗi lát một bất ngờ.", "A surprise in every chip.", "Giấm, hành, cà chua và chút ớt trộn chung. Khó tả, dễ ghiền.", "Vinegar, onion, tomato and a hint of chili all at once. Hard to describe, easy to love."),
];
