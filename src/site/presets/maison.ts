import type { BrandSettings } from "../brand-schema";
import type { SectionData } from "../sections/library";

/**
 * Bộ mẫu thương hiệu Maison (nước hoa niche).
 * Dùng khi database chưa có cài đặt, khi seed, và cho nút "Khôi phục mẫu Maison" trong admin.
 */
const name = "Maison";

export const maisonBrand: BrandSettings = {
  name,
  wordmark: "MAISON",
  orderPrefix: "MS",
  productLine: "Extrait de Parfum",
  fonts: { display: "Cormorant Garamond", sans: "Be Vietnam Pro" },
  colors: {
    ink: "#0e0c0a",
    ink2: "#13100d",
    ink3: "#1a1612",
    ink4: "#241d16",
    ivory: "#f2ebdd",
    sand: "#cfc6b6",
    smoke: "#a99f8e",
    ash: "#8c8272",
    umber: "#4a4238",
    accent: "#c8873a",
    accentLight: "#e3b479",
    accentDark: "#8a5a24",
  },
  contact: { phone: "", email: "", zalo: "", address: "" },
  vi: {
    metaTitle: `${name} – Nước hoa niche chế tác thủ công`,
    metaDescription:
      "Nước hoa niche chế tác thủ công từ trầm hương, hoa nhài, sen trắng. Khắc tên lên chai, gói quà cao cấp, giao hàng toàn quốc.",
    collectionName: "Bộ sưu tập Signature",
    newsletterText: "Nhận thông tin về bộ sưu tập mới và những mẻ hương giới hạn.",
    copyright: `© ${name} — dự án portfolio, thương hiệu giả định`,
  },
  en: {
    metaTitle: `${name} – Handcrafted niche perfumery`,
    metaDescription:
      "Handcrafted niche perfume from agarwood, jasmine and white lotus. Bottle engraving, luxury gift wrapping, nationwide delivery.",
    collectionName: "The Signature Collection",
    newsletterText: "Be the first to hear about new collections and limited batches.",
    copyright: `© ${name} — portfolio project, fictional brand`,
  },
};

export const maisonSections: SectionData[] = [
  {
    type: "hero",
    enabled: true,
    anchor: "top",
    navLabelVi: "",
    navLabelEn: "",
    content: {
      settings: {},
      vi: {
        eyebrow: "Nước hoa niche · Chế tác thủ công",
        titleA: "Mùi hương của những điều",
        titleB: "không nói thành lời",
        text: `Từ trầm hương, khói gỗ đến cơn mưa đầu mùa của Sài Gòn — mỗi chai ${name} là một ký ức được chưng cất và ủ chậm trong từng mẻ nhỏ.`,
        primaryLabel: "Khám phá bộ sưu tập",
        primaryHref: "#collection",
        secondaryLabel: "Tìm mùi hương của bạn",
        secondaryHref: "#finder",
      },
      en: {
        eyebrow: "Niche perfumery · Handcrafted",
        titleA: "The scent of things",
        titleB: "left unsaid",
        text: `From agarwood and smoked timber to the first monsoon rain over Saigon — every bottle of ${name} is a memory, distilled and slowly aged in small batches.`,
        primaryLabel: "Explore the collection",
        primaryHref: "#collection",
        secondaryLabel: "Find your scent",
        secondaryHref: "#finder",
      },
    },
  },
  {
    type: "marquee",
    enabled: true,
    anchor: "",
    navLabelVi: "",
    navLabelEn: "",
    content: {
      settings: {},
      vi: { items: ["Trầm hương", "Hổ phách", "Hoa nhài", "Sen trắng", "Cỏ vetiver", "Da thuộc", "Trà xanh", "Xạ hương"] },
      en: { items: ["Agarwood", "Amber", "Jasmine", "White lotus", "Vetiver", "Leather", "Green tea", "Musk"] },
    },
  },
  {
    type: "collection",
    enabled: true,
    anchor: "collection",
    navLabelVi: "Bộ sưu tập",
    navLabelEn: "Collection",
    content: {
      settings: { tone: "alt" },
      vi: { eyebrow: "Bộ sưu tập Signature", title: "Bốn câu chuyện, bốn mùi hương" },
      en: { eyebrow: "The Signature Collection", title: "Four stories, four scents" },
    },
  },
  {
    type: "finder",
    enabled: true,
    anchor: "finder",
    navLabelVi: "Tìm mùi hương",
    navLabelEn: "Scent Finder",
    content: {
      settings: {},
      vi: {
        eyebrow: "Scent Finder",
        title: "Bạn muốn mình mang cảm giác gì hôm nay?",
        sub: "Chọn một tâm trạng — chúng tôi sẽ gợi ý mùi hương hợp với bạn nhất.",
        moods: {
          WARM: { label: "Ấm áp", hint: "Gỗ, hổ phách, gia vị" },
          FRESH: { label: "Tươi mát", hint: "Mưa, cỏ, cam chanh" },
          MYSTERY: { label: "Bí ẩn", hint: "Khói, da thuộc, hoa tối" },
          CLEAN: { label: "Thanh lịch", hint: "Sen, trà, xạ hương" },
        },
      },
      en: {
        eyebrow: "Scent Finder",
        title: "How do you want to feel today?",
        sub: "Choose a mood — we will suggest the scent that suits you best.",
        moods: {
          WARM: { label: "Warm", hint: "Woods, amber, spice" },
          FRESH: { label: "Fresh", hint: "Rain, grass, citrus" },
          MYSTERY: { label: "Mysterious", hint: "Smoke, leather, dark florals" },
          CLEAN: { label: "Elegant", hint: "Lotus, tea, musk" },
        },
      },
    },
  },
  {
    type: "story",
    enabled: true,
    anchor: "story",
    navLabelVi: "Câu chuyện",
    navLabelEn: "Our Story",
    content: {
      settings: { tone: "light" },
      vi: {
        eyebrow: "Nghệ thuật chế tác",
        title: "Chậm rãi, từng mẻ nhỏ, bằng đôi tay",
        text: "Chúng tôi tin một mùi hương đẹp cần thời gian. Nguyên liệu được chọn lọc kỹ, phối trộn thủ công và để ủ cho đến khi các nốt hương hòa quyện trọn vẹn — không vội vàng, không sản xuất hàng loạt.",
        steps: [
          { title: "Tuyển chọn nguyên liệu", text: "Trầm hương, hoa nhài, sen trắng… mỗi nguyên liệu đều có nguồn gốc rõ ràng." },
          { title: "Phối hương & ủ chậm", text: "Công thức được tinh chỉnh qua nhiều lần thử, rồi ủ để mùi hương chín và sâu hơn." },
          { title: "Hoàn thiện thủ công", text: "Từng chai được chiết, dán nhãn và kiểm tra bằng tay trước khi đến với bạn." },
        ],
      },
      en: {
        eyebrow: "The art of perfumery",
        title: "Slowly, in small batches, by hand",
        text: "We believe a beautiful scent takes time. Ingredients are carefully sourced, blended by hand and left to mature until every note settles into harmony — never rushed, never mass-produced.",
        steps: [
          { title: "Sourcing the ingredients", text: "Agarwood, jasmine, white lotus… every ingredient has a known origin." },
          { title: "Blending & slow ageing", text: "Each formula is refined over many trials, then aged until it grows rich and deep." },
          { title: "Finished by hand", text: "Every bottle is filled, labelled and checked by hand before it reaches you." },
        ],
      },
    },
  },
  {
    type: "services",
    enabled: true,
    anchor: "services",
    navLabelVi: "Boutique",
    navLabelEn: "Boutique",
    content: {
      settings: { tone: "dark", showPrice: "yes" },
      vi: {
        eyebrow: `Trải nghiệm ${name}`,
        title: "Dịch vụ dành riêng cho bạn",
        items: [
          { title: "Discovery Set", text: "Bộ sample cả bộ sưu tập để thử trên da trước khi chọn chai lớn." },
          { title: "Khắc tên lên chai", text: "Cá nhân hóa nhãn chai bằng tên hoặc một lời nhắn riêng." },
          { title: "Gói quà cao cấp", text: "Hộp quà thủ công kèm thiệp viết tay cho những dịp đặc biệt." },
          { title: "Hẹn tại boutique", text: "Đặt lịch để chuyên viên tư vấn riêng và thử hương tại cửa hàng." },
        ],
      },
      en: {
        eyebrow: `The ${name} experience`,
        title: "Services made for you",
        items: [
          { title: "Discovery Set", text: "Samples of the whole collection, to try on skin before choosing a full bottle." },
          { title: "Bottle engraving", text: "Personalise the label with a name or a private message." },
          { title: "Luxury gift wrapping", text: "A handmade gift box with a handwritten card for special moments." },
          { title: "Boutique appointment", text: "Book a private consultation and discover the scents in store." },
        ],
      },
    },
  },
];
