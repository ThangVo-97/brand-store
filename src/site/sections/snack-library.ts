import type { Field } from "./fields";
import { EFFECT_OPTIONS } from "../detail-fields";
import type { SectionDef } from "./library";

/** Hiệu ứng "công đoạn sản xuất" khi chuyển bước (vẽ ở components/pop/step-fx.tsx) */
const effectField: Field = { kind: "select", key: "effect", label: "Hiệu ứng khi chuyển tới (công đoạn)", options: EFFECT_OPTIONS };

/**
 * KHỐI CHO CỬA HÀNG SNACK (giao diện "pop": màu gói, chữ đậm, nhiều chuyển động)
 * Sản phẩm (vị, màu gói, ảnh gói, giá) lấy tự động từ kho của cửa hàng.
 * Giao diện ở src/components/pop/*, nối vào ./render.tsx.
 */
const eyebrow: Field = { kind: "text", key: "eyebrow", label: "Dòng nhỏ phía trên", max: 80, optional: true };
const title: Field = { kind: "text", key: "title", label: "Tiêu đề (chữ to)", max: 80 };

export const SNACK_SECTIONS = {
  snackIntro: {
    label: "Snack · Màn mở đầu",
    description: "Lát khoai rơi đầy màn hình, đếm từ 0 lên 100 rồi mở trang. Có nút bỏ qua. Đặt ở đầu trang.",
    settings: [
      {
        kind: "select",
        key: "frequency",
        label: "Hiện khi nào",
        options: [
          { value: "session", label: "Lần đầu mỗi phiên", description: "Khách mở lại trang trong cùng phiên không phải xem lại." },
          { value: "always", label: "Mỗi lần tải trang" },
        ],
      },
    ],
    fields: [
      { kind: "text", key: "loading", label: "Chữ khi đang tải", max: 60 },
      { kind: "text", key: "skip", label: "Nút bỏ qua", max: 30 },
    ],
    defaults: {
      settings: { frequency: "session" },
      vi: { loading: "Đang chiên giòn", skip: "Bỏ qua intro" },
      en: { loading: "Frying fresh", skip: "Skip intro" },
    },
  },
  snackHero: {
    label: "Snack · Hero vòng cung",
    description: "Các gói xếp vòng cung trên nền vòng tròn. Đổi vị thì màu nền đổi theo màu gói. Có tự chạy, vuốt và nút qua lại.",
    settings: [
      {
        kind: "select",
        key: "autoplay",
        label: "Tự chuyển vị",
        options: [
          { value: "5", label: "Mỗi 5 giây" },
          { value: "3", label: "Mỗi 3 giây" },
          { value: "8", label: "Mỗi 8 giây" },
          { value: "off", label: "Không tự chạy" },
        ],
      },
    ],
    fields: [
      { kind: "text", key: "hint", label: "Dòng hướng dẫn", max: 120, optional: true },
      { kind: "text", key: "cta", label: "Nút xem vị", max: 30 },
      { kind: "text", key: "autoplayLabel", label: "Chữ nút tự chạy", max: 20 },
    ],
    defaultAnchor: "top",
    defaults: {
      settings: { autoplay: "5" },
      vi: {
        hint: "Vuốt để xem · Bấm vào gói để xem vị · Cuộn để khám phá",
        cta: "Xem vị này",
        autoplayLabel: "Tự chạy",
      },
      en: {
        hint: "Swipe to browse · Tap a bag to open · Scroll to explore",
        cta: "See this flavor",
        autoplayLabel: "Autoplay",
      },
    },
  },
  snackStory: {
    label: "Snack · Bên trong gói (cuộn)",
    description: "Màn hình đứng yên, gói snack lật và xoay khi cuộn. Mỗi bước có số to, tiêu đề, đoạn chữ và chấm chú thích chỉ vào gói.",
    settings: [],
    fields: [
      eyebrow,
      { kind: "text", key: "product", label: "Gói dùng để kể (slug sản phẩm)", max: 60, optional: true, hint: "Để trống: dùng sản phẩm đầu tiên. Màu nền theo màu gói." },
      {
        kind: "list",
        key: "steps",
        label: "Các bước",
        itemLabel: "Bước",
        min: 1,
        max: 6,
        fields: [
          { kind: "text", key: "title", label: "Tiêu đề", max: 40 },
          { kind: "text", key: "text", label: "Đoạn chữ", max: 240, multiline: true },
          { kind: "lines", key: "callouts", label: "Chú thích trên gói", max: 3, hint: "Mỗi dòng: Tên | mô tả ngắn" },
          effectField,
          { kind: "image", key: "image", label: "Ảnh riêng cho bước này", optional: true, hint: "Để trống: dùng ảnh của gói dùng để kể" },
        ],
      },
    ],
    defaultAnchor: "inside",
    defaults: {
      settings: {},
      vi: {
        eyebrow: "Bên trong gói",
        product: "",
        steps: [
          { title: "Đóng gói giữ giòn", text: "Màng nhôm nhiều lớp chặn ánh sáng và hơi ẩm, đệm khí giữ từng lát nguyên vẹn tới tay bạn.", callouts: ["Mép hàn nhiệt | Khoá độ giòn", "Màng nhôm | Chặn sáng và ẩm", "Đệm khí | Lát không vỡ"], effect: "pack", image: "" },
          { title: "Bắt đầu từ củ khoai", text: "Khoai tây Đà Lạt chọn từng củ, rửa sạch, giữ vỏ mỏng cho vị đất tự nhiên.", callouts: ["Khoai Đà Lạt | Thu hoạch trong tuần"], effect: "potato", image: "" },
          { title: "Cắt mỏng như giấy", text: "Mỗi lát dày 1,4 mm, chiên ở nhiệt độ thấp để giòn đều mà không khô dầu.", callouts: ["1,4 mm | Mỏng đều từng lát"], effect: "slice", image: "" },
          { title: "Rắc vị thật đậm", text: "Gia vị rắc hai lần khi lát còn ấm, bám đều tới tận lát cuối gói.", callouts: [], effect: "season", image: "" },
        ],
      },
      en: {
        eyebrow: "Inside the bag",
        product: "",
        steps: [
          { title: "Built to protect", text: "Multi-layer foil blocks light and moisture, and an air cushion keeps every chip whole on the way to you.", callouts: ["Heat-sealed crimp | Locks the crunch in", "Foil film | Blocks light & moisture", "Air cushion | Keeps chips whole"], effect: "pack", image: "" },
          { title: "It starts in the soil", text: "Da Lat potatoes, picked one by one, washed and left with a thin skin for an earthy taste.", callouts: ["Da Lat potatoes | Harvested this week"], effect: "potato", image: "" },
          { title: "Cut paper-thin", text: "Every slice is 1.4 mm thick and fried low and slow, so it crunches evenly without the grease.", callouts: ["1.4 mm | Evenly thin"], effect: "slice", image: "" },
          { title: "Seasoned twice", text: "Seasoning goes on twice while the chips are still warm, so the last chip tastes like the first.", callouts: [], effect: "season", image: "" },
        ],
      },
    },
  },
  snackBurst: {
    label: "Snack · Gói nổ tung (cuộn)",
    description: "Cuộn xuống thì gói rung rồi nổ thành hàng trăm lát khoai, kèm bộ đếm tốc độ.",
    settings: [],
    fields: [
      title,
      { kind: "text", key: "unit", label: "Đơn vị bộ đếm", max: 30 },
      { kind: "text", key: "caption", label: "Dòng nhỏ dưới bộ đếm", max: 120, optional: true },
    ],
    defaults: {
      settings: {},
      vi: { title: "Giòn từng lát", unit: "lát / giây", caption: "Tốc độ giòn đo trong phòng thí nghiệm của chúng tôi (nói vui thôi)." },
      en: { title: "Crunch, every chip", unit: "chips / sec", caption: "Crunch speed measured in our very serious lab." },
    },
  },
  snackGrid: {
    label: "Snack · Bức tường vị",
    description: "Lưới thẻ vị nhiều màu. Thẻ nghiêng theo chuột, bấm + là gói bay vào giỏ.",
    settings: [],
    fields: [
      eyebrow,
      title,
      { kind: "text", key: "text", label: "Đoạn chữ", max: 200, optional: true },
      { kind: "text", key: "added", label: "Thông báo khi thêm", max: 40 },
    ],
    defaultAnchor: "flavors",
    defaults: {
      settings: {},
      vi: { eyebrow: "Bức tường vị · Gói nào cũng được", title: "Chọn một gói", text: "Nghiêng thẻ, bấm vào gói, bấm + để thả gói vào giỏ.", added: "Đã vào giỏ!" },
      en: { eyebrow: "The wall · Pick a bag, any bag", title: "Grab a bag", text: "Tilt a card, press it, hit + to toss a bag in your basket.", added: "In the basket!" },
    },
  },
  snackPack: {
    label: "Snack · Combo tự chọn",
    description: "Kéo hoặc bấm gói vào khay. Đủ số gói của combo (cài ở Cửa hàng) thì thêm cả combo vào giỏ với giá giảm.",
    settings: [],
    fields: [
      eyebrow,
      title,
      { kind: "text", key: "highlight", label: "Dòng nhấn (giá giảm)", max: 60, optional: true, hint: "{amount} = số tiền giảm" },
      { kind: "text", key: "hint", label: "Hướng dẫn trong khay", max: 80 },
      { kind: "text", key: "pick", label: "Nút khi chưa đủ", max: 40, hint: "{n} = số gói còn thiếu" },
      { kind: "text", key: "add", label: "Nút thêm combo", max: 40 },
    ],
    defaultAnchor: "combo",
    defaults: {
      settings: {},
      vi: { eyebrow: "Tự chọn combo", title: "Chọn 3 gói", highlight: "Tiết kiệm {amount}", hint: "Kéo hoặc bấm gói để bỏ vào khay", pick: "Chọn thêm {n} gói", add: "Thêm combo vào giỏ" },
      en: { eyebrow: "Build a box", title: "Build your 3-pack", highlight: "& save {amount}", hint: "Drag or tap bags into the tray", pick: "Pick {n} more", add: "Add bundle to basket" },
    },
  },
  snackRack: {
    label: "Snack · Kệ vị",
    description: "Kệ ngang treo tất cả các vị, lướt bằng thanh thước. Bấm vào gói để xem chi tiết.",
    settings: [],
    fields: [eyebrow, title, { kind: "text", key: "hint", label: "Chữ cạnh thước", max: 40, optional: true }],
    defaultAnchor: "range",
    defaults: {
      settings: {},
      vi: { eyebrow: "Kệ hàng · {n} vị", title: "Chọn độ giòn", hint: "Kéo thước để lướt" },
      en: { eyebrow: "The rack · {n} flavors", title: "Pick your crunch", hint: "Drag the ruler" },
    },
  },
  snackNewsletter: {
    label: "Snack · Đăng ký nhận tin",
    description: "Nền đỏ đậm, tiêu đề lớn và ô email (lưu vào danh sách người đăng ký của cửa hàng).",
    settings: [],
    fields: [
      title,
      { kind: "text", key: "text", label: "Đoạn chữ", max: 200, optional: true },
      { kind: "text", key: "placeholder", label: "Chữ mờ trong ô email", max: 40 },
      { kind: "text", key: "success", label: "Thông báo đăng ký xong", max: 80 },
    ],
    defaultAnchor: "newsletter",
    defaults: {
      settings: {},
      vi: { title: "Thử vị mới đầu tiên", text: "Vị giới hạn, lời mời nếm thử và thỉnh thoảng một sự thật rất nghiêm túc về khoai tây.", placeholder: "email@cuaban.com", success: "Xong! Hẹn gặp ở hộp thư." },
      en: { title: "First dibs on new flavors", text: "Limited drops, taste-test invites and the occasional very serious chip fact.", placeholder: "your@email.com", success: "Done! See you in your inbox." },
    },
  },
} satisfies Record<string, SectionDef>;
