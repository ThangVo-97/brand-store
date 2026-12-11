import { z } from "zod";
import { objectSchema, type Field } from "./fields";
import { heroAnimationOptions } from "./hero-animations";
import { heroMotionOptions, LEGACY_IMAGE_EFFECTS } from "./hero-motions";
import { heroVisualOptions } from "./hero-visuals";
import { SNACK_SECTIONS } from "./snack-library";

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
  /**
   * Animation của hero: các ô cài đặt (select) gộp thành MỘT khối "Animation" trong admin (HeroStyleEditor),
   * và trang dùng template được chọn riêng ngay trong khối hero ở màn Hình & chữ.
   */
  styleKeys?: string[];
  /** Nâng cấp cài đặt lưu theo kiểu cũ trước khi kiểm tra (dữ liệu trong DB, file nhập) */
  upgradeSettings?: (settings: Record<string, unknown>) => Record<string, unknown>;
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
const titleOpt: Field = { kind: "text", key: "title", label: "Tiêu đề", max: 140, optional: true };
const columns: Field = {
  kind: "select",
  key: "columns",
  label: "Số cột (màn hình lớn)",
  options: [
    { value: "3", label: "3 cột" },
    { value: "2", label: "2 cột" },
    { value: "4", label: "4 cột" },
  ],
};
/** Thư viện hiệu ứng – chỉ dùng cho khối hero */
const heroAnimation: Field = { kind: "select", key: "animation", label: "Hiệu ứng chữ", options: heroAnimationOptions() };
const buttons: Field[] = [
  { kind: "text", key: "primaryLabel", label: "Nút chính – chữ", max: 40, optional: true },
  { kind: "href", key: "primaryHref", label: "Nút chính – link", optional: true },
  { kind: "text", key: "secondaryLabel", label: "Nút phụ – chữ", max: 40, optional: true },
  { kind: "href", key: "secondaryHref", label: "Nút phụ – link", optional: true },
];

export const SECTION_LIBRARY = {
  hero: {
    label: "Hero 3D (nước hoa)",
    description: "Màn hình đầu trang: tiêu đề lớn, đoạn giới thiệu, 2 nút và chai 3D lơ lửng lấy từ sản phẩm trong kho.",
    settings: [heroAnimation],
    styleKeys: ["animation"],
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
      settings: { animation: "rise" },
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
          { kind: "text", key: "text", label: "Mô tả", max: 300, multiline: true, optional: true },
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
          { kind: "text", key: "text", label: "Mô tả", max: 300, multiline: true, optional: true },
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
    settings: [
      tone,
      {
        kind: "select",
        key: "layout",
        label: "Bố cục",
        options: [
          { value: "stack", label: "Tiêu đề trên, câu hỏi dưới" },
          { value: "split", label: "Tiêu đề rất to bên trái (kiểu pop)" },
        ],
      },
    ],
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
  heroImage: {
    label: "Hero có ảnh",
    description: "Màn hình đầu trang: tiêu đề lớn, đoạn giới thiệu, 2 nút. Bên cạnh là ảnh phẳng hoặc một cảnh 3D (điện thoại, laptop, ảnh nổi, khối cầu…). Đặt bên phải, bên trái hoặc làm nền.",
    settings: [
      tone,
      {
        kind: "select",
        key: "layout",
        label: "Vị trí ảnh",
        options: [
          { value: "right", label: "Ảnh bên phải" },
          { value: "left", label: "Ảnh bên trái" },
          { value: "background", label: "Ảnh làm nền (chữ đè lên)" },
        ],
      },
      { kind: "select", key: "visual", label: "Hình bên phải", options: heroVisualOptions() },
      { kind: "select", key: "motion", label: "Chuyển động hình", options: heroMotionOptions() },
      heroAnimation,
    ],
    styleKeys: ["visual", "motion", "animation"],
    // "Hiệu ứng" cũ có cả chuyển động ảnh (zoom/float/tilt/parallax) → chuyển sang "Chuyển động hình"
    upgradeSettings: (st) => {
      const legacy = LEGACY_IMAGE_EFFECTS[st.animation as string];
      return legacy ? { ...st, animation: "rise", motion: st.motion ?? legacy } : st;
    },
    fields: [
      eyebrow,
      title,
      { kind: "text", key: "highlight", label: "Phần tiêu đề in nghiêng màu nhấn", max: 120, optional: true },
      { kind: "text", key: "text", label: "Đoạn giới thiệu", max: 500, multiline: true, optional: true },
      { kind: "image", key: "image", label: "Ảnh chính", hint: "Nên dùng ảnh rộng ≥ 1600px, nền trong (PNG/WEBP) nếu là ảnh sản phẩm. Với Điện thoại / Laptop 3D: ảnh hiển thị trên màn hình" },
      ...buttons,
    ],
    defaultAnchor: "top",
    defaults: {
      settings: { tone: "dark", layout: "right", visual: "image", motion: "auto", animation: "rise" },
      vi: { eyebrow: "Ra mắt", title: "Tên sản phẩm", highlight: "thế hệ mới", text: "Một câu giới thiệu ngắn về sản phẩm.", image: "", primaryLabel: "Mua ngay", primaryHref: "#products", secondaryLabel: "Xem thông số", secondaryHref: "#specs" },
      en: { eyebrow: "New", title: "Product name", highlight: "next generation", text: "A short line about the product.", image: "", primaryLabel: "Buy now", primaryHref: "#products", secondaryLabel: "See specs", secondaryHref: "#specs" },
    },
  },
  imageText: {
    label: "Ảnh + chữ",
    description: "Một ảnh lớn cạnh đoạn giới thiệu. Thêm nhiều khối này, đổi bên ảnh xen kẽ để kể từng điểm mạnh.",
    settings: [
      tone,
      { kind: "select", key: "imageSide", label: "Ảnh nằm", options: [{ value: "left", label: "Bên trái" }, { value: "right", label: "Bên phải" }] },
    ],
    fields: [
      { kind: "image", key: "image", label: "Ảnh" },
      eyebrow,
      title,
      { kind: "text", key: "text", label: "Nội dung", max: 1500, multiline: true, optional: true },
      { kind: "text", key: "buttonLabel", label: "Nút – chữ", max: 40, optional: true },
      { kind: "href", key: "buttonHref", label: "Nút – link", optional: true },
    ],
    defaults: {
      settings: { tone: "dark", imageSide: "left" },
      vi: { image: "", eyebrow: "", title: "Điểm nổi bật", text: "Mô tả điểm nổi bật.", buttonLabel: "", buttonHref: "" },
      en: { image: "", eyebrow: "", title: "Highlight", text: "Describe the highlight.", buttonLabel: "", buttonHref: "" },
    },
  },
  features: {
    label: "Tính năng",
    description: "Lưới các tính năng, mỗi ô có ảnh/biểu tượng nhỏ (không bắt buộc), tiêu đề và mô tả.",
    settings: [tone, columns],
    fields: [
      eyebrow,
      title,
      { kind: "text", key: "sub", label: "Mô tả", max: 400, optional: true },
      {
        kind: "list",
        key: "items",
        label: "Tính năng",
        itemLabel: "Tính năng",
        min: 1,
        max: 12,
        fields: [
          { kind: "image", key: "image", label: "Ảnh / biểu tượng", optional: true },
          { kind: "text", key: "title", label: "Tên", max: 80 },
          { kind: "text", key: "text", label: "Mô tả", max: 300, multiline: true, optional: true },
        ],
      },
    ],
    defaultAnchor: "features",
    defaults: {
      settings: { tone: "alt", columns: "3" },
      vi: { eyebrow: "Tính năng", title: "Vì sao bạn sẽ thích", sub: "", items: [{ image: "", title: "Tính năng 1", text: "" }, { image: "", title: "Tính năng 2", text: "" }, { image: "", title: "Tính năng 3", text: "" }] },
      en: { eyebrow: "Features", title: "Why you will love it", sub: "", items: [{ image: "", title: "Feature 1", text: "" }, { image: "", title: "Feature 2", text: "" }, { image: "", title: "Feature 3", text: "" }] },
    },
  },
  stats: {
    label: "Số liệu nổi bật",
    description: "Hàng số lớn kèm chú thích, ví dụ “20 giờ – thời lượng pin”.",
    settings: [tone],
    fields: [
      eyebrow,
      titleOpt,
      {
        kind: "list",
        key: "items",
        label: "Số liệu",
        itemLabel: "Số liệu",
        min: 1,
        max: 6,
        fields: [
          { kind: "text", key: "value", label: "Con số", max: 20 },
          { kind: "text", key: "label", label: "Chú thích", max: 80 },
        ],
      },
    ],
    defaults: {
      settings: { tone: "dark" },
      vi: { eyebrow: "", title: "", items: [{ value: "20 giờ", label: "Thời lượng pin" }, { value: "1.2 kg", label: "Trọng lượng" }, { value: "2 năm", label: "Bảo hành" }] },
      en: { eyebrow: "", title: "", items: [{ value: "20 hrs", label: "Battery life" }, { value: "1.2 kg", label: "Weight" }, { value: "2 years", label: "Warranty" }] },
    },
  },
  specs: {
    label: "Thông số kỹ thuật",
    description: "Bảng thông số hai cột (tên – giá trị), có thể kèm ảnh sản phẩm bên cạnh.",
    settings: [tone],
    fields: [
      eyebrow,
      title,
      { kind: "image", key: "image", label: "Ảnh bên cạnh", optional: true },
      {
        kind: "list",
        key: "rows",
        label: "Thông số",
        itemLabel: "Dòng",
        min: 1,
        max: 30,
        fields: [
          { kind: "text", key: "label", label: "Tên thông số", max: 60 },
          { kind: "text", key: "value", label: "Giá trị", max: 200, optional: true },
        ],
      },
    ],
    defaultAnchor: "specs",
    defaults: {
      settings: { tone: "dark" },
      vi: { eyebrow: "Thông số", title: "Cấu hình chi tiết", image: "", rows: [{ label: "Màn hình", value: "" }, { label: "Bộ xử lý", value: "" }, { label: "Bộ nhớ", value: "" }] },
      en: { eyebrow: "Specs", title: "Technical specifications", image: "", rows: [{ label: "Display", value: "" }, { label: "Processor", value: "" }, { label: "Memory", value: "" }] },
    },
  },
  showcase: {
    label: "Sản phẩm / phiên bản",
    description: "Thẻ sản phẩm có ảnh, tên, giá (chữ tự do) và nút dẫn tới link mua bên ngoài. Không dùng giỏ hàng của web.",
    settings: [tone, columns],
    fields: [
      eyebrow,
      title,
      {
        kind: "list",
        key: "items",
        label: "Sản phẩm",
        itemLabel: "Sản phẩm",
        min: 1,
        max: 12,
        fields: [
          { kind: "image", key: "image", label: "Ảnh" },
          { kind: "text", key: "name", label: "Tên", max: 80 },
          { kind: "text", key: "price", label: "Giá (chữ tự do, ví dụ “Từ 24.990.000₫”)", max: 60, optional: true },
          { kind: "text", key: "text", label: "Mô tả ngắn", max: 300, multiline: true, optional: true },
          { kind: "text", key: "buttonLabel", label: "Nút – chữ", max: 40, optional: true },
          { kind: "href", key: "buttonHref", label: "Nút – link", optional: true },
        ],
      },
    ],
    defaultAnchor: "products",
    defaults: {
      settings: { tone: "alt", columns: "3" },
      vi: { eyebrow: "Sản phẩm", title: "Chọn phiên bản của bạn", items: [{ image: "", name: "Phiên bản tiêu chuẩn", price: "", text: "", buttonLabel: "Mua ngay", buttonHref: "" }, { image: "", name: "Phiên bản Pro", price: "", text: "", buttonLabel: "Mua ngay", buttonHref: "" }] },
      en: { eyebrow: "Products", title: "Choose your model", items: [{ image: "", name: "Standard", price: "", text: "", buttonLabel: "Buy now", buttonHref: "" }, { image: "", name: "Pro", price: "", text: "", buttonLabel: "Buy now", buttonHref: "" }] },
    },
  },
  gallery: {
    label: "Thư viện ảnh",
    description: "Lưới ảnh có chú thích (không bắt buộc).",
    settings: [tone, columns],
    fields: [
      eyebrow,
      titleOpt,
      {
        kind: "list",
        key: "items",
        label: "Ảnh",
        itemLabel: "Ảnh",
        min: 1,
        max: 24,
        fields: [
          { kind: "image", key: "image", label: "Ảnh" },
          { kind: "text", key: "caption", label: "Chú thích", max: 120, optional: true },
        ],
      },
    ],
    defaultAnchor: "gallery",
    defaults: {
      settings: { tone: "dark", columns: "3" },
      vi: { eyebrow: "", title: "Hình ảnh", items: [{ image: "", caption: "" }, { image: "", caption: "" }, { image: "", caption: "" }] },
      en: { eyebrow: "", title: "Gallery", items: [{ image: "", caption: "" }, { image: "", caption: "" }, { image: "", caption: "" }] },
    },
  },
  ...SNACK_SECTIONS,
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
function withDefaults(v: unknown, defaults: Record<string, unknown> | undefined) {
  if (!v || typeof v !== "object" || Array.isArray(v) || !defaults) return v;
  const out: Record<string, unknown> = { ...(v as Record<string, unknown>) };
  for (const [k, d] of Object.entries(defaults)) {
    if (out[k] === undefined) out[k] = structuredClone(d);
    // danh sách: mục thứ i thiếu ô mới → lấy ô đó từ mục thứ i (hoặc mục cuối) của nội dung mặc định
    else if (Array.isArray(out[k]) && Array.isArray(d) && d.length && typeof d[0] === "object")
      out[k] = (out[k] as unknown[]).map((item, i) => withDefaults(item, (d[Math.min(i, d.length - 1)] as Record<string, unknown>) ?? undefined));
  }
  return out;
}

export function sectionSchema(type: SectionType) {
  const def = getDef(type);
  const locale = objectSchema(def.fields);
  return z.object({
    anchor: anchorSchema,
    navLabelVi: navLabel,
    navLabelEn: navLabel,
    content: z.object({
      settings: def.upgradeSettings
        ? z.preprocess((v) => (v && typeof v === "object" ? def.upgradeSettings!(v as Record<string, unknown>) : v), objectSchema(def.settings))
        : objectSchema(def.settings),
      // Ô mới thêm vào khối sau khi đã lưu → lấy nội dung mặc định cho ô đó (khối cũ không bị bỏ qua vì thiếu ô)
      vi: z.preprocess((v) => withDefaults(v, def.defaults.vi), locale),
      en: z.preprocess((v) => withDefaults(v, def.defaults.en), locale),
    }),
  });
}

/**
 * Animation riêng của một trang dùng template (ghi đè cài đặt của template).
 * Mọi ô đều không bắt buộc: ô không có → dùng lựa chọn của template.
 */
export function styleOverrideSchema(type: SectionType) {
  const def = getDef(type);
  const keys = def.styleKeys ?? [];
  return z.object(
    Object.fromEntries(
      def.settings.filter((f) => f.kind === "select" && keys.includes(f.key)).map((f) => [f.key, z.enum((f as Extract<Field, { kind: "select" }>).options.map((o) => o.value) as [string, ...string[]]).optional()]),
    ),
  );
}

export type SectionData = {
  type: SectionType;
  enabled: boolean;
  anchor: string;
  navLabelVi: string;
  navLabelEn: string;
  content: { settings: Record<string, unknown>; vi: Record<string, unknown>; en: Record<string, unknown> };
};
