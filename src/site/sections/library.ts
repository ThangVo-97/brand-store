import { z } from "zod";
import { objectSchema, type Field } from "./fields";

/**
 * THƯ VIỆN KHỐI
 * Mỗi khối gồm: mô tả cho admin, ô cài đặt chung (không theo ngôn ngữ),
 * ô nội dung (nhập riêng cho vi và en) và nội dung mẫu khi thêm mới.
 * Giao diện của khối nằm ở ./render.tsx – thêm khối mới thì sửa cả hai file.
 *
 * File này chạy được cả ở client (form admin) lẫn server.
 */
export type SectionDef = {
  label: string;
  description: string;
  /** Cài đặt chung cho cả hai ngôn ngữ */
  settings: Field[];
  /** Nội dung, nhập riêng cho vi và en */
  fields: Field[];
  defaultAnchor?: string;
  defaults: { settings: Record<string, unknown>; vi: Record<string, unknown>; en: Record<string, unknown> };
};

const tone: Field = {
  kind: "select",
  key: "tone",
  label: "Nền",
  options: [
    { value: "dark", label: "Tối (màu nền chính)" },
    { value: "alt", label: "Tối phụ (màu nền phụ)" },
    { value: "light", label: "Sáng (đảo màu)" },
  ],
};
const align: Field = {
  kind: "select",
  key: "align",
  label: "Căn chữ",
  options: [
    { value: "left", label: "Trái" },
    { value: "center", label: "Giữa" },
  ],
};
const eyebrow: Field = { kind: "text", key: "eyebrow", label: "Dòng nhỏ phía trên", max: 80, optional: true };
const title: Field = { kind: "text", key: "title", label: "Tiêu đề", max: 140 };

export const SECTION_LIBRARY = {
  hero: {
    label: "Hero 3D",
    description: "Màn hình đầu trang: tiêu đề lớn, đoạn giới thiệu, 2 nút và chai 3D lơ lửng.",
    settings: [],
    fields: [
      eyebrow,
      { kind: "text", key: "titleA", label: "Tiêu đề – phần thường", max: 120 },
      { kind: "text", key: "titleB", label: "Tiêu đề – phần in nghiêng màu nhấn", max: 120, optional: true },
      { kind: "text", key: "text", label: "Đoạn giới thiệu", max: 400, multiline: true },
      { kind: "text", key: "primaryLabel", label: "Nút chính – chữ", max: 40, optional: true },
      { kind: "href", key: "primaryHref", label: "Nút chính – link", optional: true },
      { kind: "text", key: "secondaryLabel", label: "Nút phụ – chữ", max: 40, optional: true },
      { kind: "href", key: "secondaryHref", label: "Nút phụ – link", optional: true },
    ],
    defaultAnchor: "top",
    defaults: {
      settings: {},
      vi: { eyebrow: "Bộ sưu tập mới", titleA: "Tiêu đề chính của", titleB: "thương hiệu", text: "Một đoạn ngắn giới thiệu thương hiệu.", primaryLabel: "Khám phá", primaryHref: "#collection", secondaryLabel: "", secondaryHref: "" },
      en: { eyebrow: "New collection", titleA: "The headline of", titleB: "your brand", text: "A short introduction to the brand.", primaryLabel: "Explore", primaryHref: "#collection", secondaryLabel: "", secondaryHref: "" },
    },
  },
  marquee: {
    label: "Dải chữ chạy",
    description: "Một hàng chữ chạy ngang liên tục, hợp để liệt kê nguyên liệu, giá trị, từ khoá.",
    settings: [],
    fields: [{ kind: "lines", key: "items", label: "Các cụm chữ", max: 20, hint: "Mỗi dòng một cụm" }],
    defaults: { settings: {}, vi: { items: ["Thủ công", "Tự nhiên", "Bền vững"] }, en: { items: ["Handmade", "Natural", "Sustainable"] } },
  },
  collection: {
    label: "Bộ sưu tập",
    description: "Lưới tất cả sản phẩm đang bán, lấy tự động từ database.",
    settings: [tone],
    fields: [eyebrow, title],
    defaultAnchor: "collection",
    defaults: { settings: { tone: "alt" }, vi: { eyebrow: "Bộ sưu tập", title: "Sản phẩm của chúng tôi" }, en: { eyebrow: "Collection", title: "Our products" } },
  },
  finder: {
    label: "Gợi ý theo tâm trạng",
    description: "Khách chọn một trong 4 tâm trạng, khối gợi ý sản phẩm có tâm trạng tương ứng (cột Mood của sản phẩm).",
    settings: [],
    fields: [
      eyebrow,
      title,
      { kind: "text", key: "sub", label: "Mô tả", max: 300, optional: true },
      {
        kind: "group",
        key: "moods",
        label: "Tên 4 tâm trạng",
        fields: (["WARM", "FRESH", "MYSTERY", "CLEAN"] as const).map((m) => ({
          kind: "group" as const,
          key: m,
          label: m,
          fields: [
            { kind: "text" as const, key: "label", label: "Tên", max: 30 },
            { kind: "text" as const, key: "hint", label: "Gợi ý", max: 60, optional: true },
          ],
        })),
      },
    ],
    defaultAnchor: "finder",
    defaults: {
      settings: {},
      vi: { eyebrow: "Gợi ý", title: "Hôm nay bạn muốn cảm giác thế nào?", sub: "", moods: { WARM: { label: "Ấm áp", hint: "" }, FRESH: { label: "Tươi mát", hint: "" }, MYSTERY: { label: "Bí ẩn", hint: "" }, CLEAN: { label: "Thanh lịch", hint: "" } } },
      en: { eyebrow: "Finder", title: "How do you want to feel today?", sub: "", moods: { WARM: { label: "Warm", hint: "" }, FRESH: { label: "Fresh", hint: "" }, MYSTERY: { label: "Mysterious", hint: "" }, CLEAN: { label: "Elegant", hint: "" } } },
    },
  },
  story: {
    label: "Câu chuyện & các bước",
    description: "Đoạn kể chuyện bên trái, các bước đánh số La Mã bên phải.",
    settings: [tone],
    fields: [
      eyebrow,
      title,
      { kind: "text", key: "text", label: "Đoạn văn", max: 1000, multiline: true },
      {
        kind: "list",
        key: "steps",
        label: "Các bước",
        itemLabel: "Bước",
        min: 1,
        max: 6,
        fields: [
          { kind: "text", key: "title", label: "Tên bước", max: 80 },
          { kind: "text", key: "text", label: "Mô tả", max: 300, multiline: true },
        ],
      },
    ],
    defaultAnchor: "story",
    defaults: {
      settings: { tone: "light" },
      vi: { eyebrow: "Câu chuyện", title: "Cách chúng tôi làm ra sản phẩm", text: "Kể ngắn gọn về thương hiệu.", steps: [{ title: "Bước một", text: "" }] },
      en: { eyebrow: "Our story", title: "How we make our products", text: "A short story about the brand.", steps: [{ title: "Step one", text: "" }] },
    },
  },
  services: {
    label: "Dịch vụ / Điểm nổi bật",
    description: "Lưới các ô có biểu tượng, tiêu đề và mô tả. Kèm dòng “Giá từ …” lấy từ sản phẩm.",
    settings: [
      tone,
      { kind: "select", key: "showPrice", label: "Dòng “Giá từ …”", options: [{ value: "yes", label: "Hiện" }, { value: "no", label: "Ẩn" }] },
    ],
    fields: [
      eyebrow,
      title,
      {
        kind: "list",
        key: "items",
        label: "Các ô",
        itemLabel: "Ô",
        min: 1,
        max: 8,
        fields: [
          { kind: "text", key: "title", label: "Tiêu đề", max: 80 },
          { kind: "text", key: "text", label: "Mô tả", max: 300, multiline: true },
        ],
      },
    ],
    defaultAnchor: "services",
    defaults: {
      settings: { tone: "dark", showPrice: "yes" },
      vi: { eyebrow: "Dịch vụ", title: "Dành riêng cho bạn", items: [{ title: "Giao hàng toàn quốc", text: "" }] },
      en: { eyebrow: "Services", title: "Made for you", items: [{ title: "Nationwide delivery", text: "" }] },
    },
  },
  text: {
    label: "Đoạn văn",
    description: "Tiêu đề và một đoạn văn bản. Dùng cho giới thiệu, cam kết, thông báo.",
    settings: [tone, align],
    fields: [eyebrow, title, { kind: "text", key: "text", label: "Nội dung", max: 3000, multiline: true, hint: "Xuống dòng sẽ được giữ nguyên" }],
    defaults: {
      settings: { tone: "dark", align: "center" },
      vi: { eyebrow: "", title: "Tiêu đề đoạn văn", text: "Nội dung đoạn văn." },
      en: { eyebrow: "", title: "Section title", text: "Section text." },
    },
  },
  cta: {
    label: "Banner kêu gọi",
    description: "Dải nổi bật với một câu kêu gọi và một nút, ví dụ đặt lịch, ưu đãi.",
    settings: [tone],
    fields: [
      title,
      { kind: "text", key: "text", label: "Mô tả", max: 400, multiline: true, optional: true },
      { kind: "text", key: "buttonLabel", label: "Chữ trên nút", max: 40 },
      { kind: "href", key: "buttonHref", label: "Link của nút" },
    ],
    defaults: {
      settings: { tone: "light" },
      vi: { title: "Ưu đãi cho đơn đầu tiên", text: "", buttonLabel: "Mua ngay", buttonHref: "#collection" },
      en: { title: "A gift for your first order", text: "", buttonLabel: "Shop now", buttonHref: "#collection" },
    },
  },
  faq: {
    label: "Câu hỏi thường gặp",
    description: "Danh sách câu hỏi mở/đóng.",
    settings: [tone],
    fields: [
      eyebrow,
      title,
      {
        kind: "list",
        key: "items",
        label: "Câu hỏi",
        itemLabel: "Câu",
        min: 1,
        max: 20,
        fields: [
          { kind: "text", key: "question", label: "Câu hỏi", max: 200 },
          { kind: "text", key: "answer", label: "Trả lời", max: 2000, multiline: true },
        ],
      },
    ],
    defaultAnchor: "faq",
    defaults: {
      settings: { tone: "dark" },
      vi: { eyebrow: "", title: "Câu hỏi thường gặp", items: [{ question: "Bao lâu thì nhận được hàng?", answer: "2–4 ngày làm việc." }] },
      en: { eyebrow: "", title: "Frequently asked questions", items: [{ question: "How long does delivery take?", answer: "2–4 business days." }] },
    },
  },
} satisfies Record<string, SectionDef>;

export type SectionType = keyof typeof SECTION_LIBRARY;
export const SECTION_TYPES = Object.keys(SECTION_LIBRARY) as SectionType[];

export function isSectionType(v: string): v is SectionType {
  return v in SECTION_LIBRARY;
}

export function getDef(type: SectionType): SectionDef {
  return SECTION_LIBRARY[type];
}

const anchorSchema = z
  .string()
  .trim()
  .max(40)
  .refine((v) => v === "" || /^[a-z0-9-]+$/.test(v), "Chỉ dùng chữ thường không dấu, số và dấu gạch ngang");
const navLabel = z.string().trim().max(30);

/** Schema của một khối hoàn chỉnh (dùng khi lưu, nhập file) */
export function sectionSchema(type: SectionType) {
  const def = getDef(type);
  const locale = objectSchema(def.fields);
  return z.object({
    anchor: anchorSchema,
    navLabelVi: navLabel,
    navLabelEn: navLabel,
    content: z.object({ settings: objectSchema(def.settings), vi: locale, en: locale }),
  });
}

export type SectionData = {
  type: SectionType;
  enabled: boolean;
  anchor: string;
  navLabelVi: string;
  navLabelEn: string;
  content: { settings: Record<string, unknown>; vi: Record<string, unknown>; en: Record<string, unknown> };
};
