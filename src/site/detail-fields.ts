import type { Field } from "./sections/fields";

/**
 * Thuộc tính ở màn đầu trang chi tiết sản phẩm (ảnh tròn + các nút vòng cung) – dùng cho mọi cửa hàng.
 * Sửa trong admin: Giao diện → Trang chi tiết sản phẩm. Lưu trong store.brand.detail (vi/en).
 */
export type DetailStep = { label: string; value: string; title: string; text: string; effect: string; image: string };

export const EFFECT_OPTIONS = [
  { value: "flavor", label: "Thành phẩm – vòng sáng toả ra" },
  { value: "potato", label: "Snack · Củ khoai – ảnh lăn vào, màu đất" },
  { value: "slice", label: "Snack · Cắt lát – dao lướt qua, ảnh tách lát" },
  { value: "fry", label: "Snack · Chiên – bong bóng dầu, ánh vàng" },
  { value: "season", label: "Snack · Rắc vị – hạt gia vị rơi" },
  { value: "mist", label: "Nước hoa · Xịt sương – hạt sương bay qua" },
  { value: "bloom", label: "Nước hoa · Hoa nở – cánh hoa rơi" },
  { value: "amber", label: "Nước hoa · Hổ phách – quầng ấm xoáy chậm" },
  { value: "drop", label: "Giọt rơi – giọt chạm và gợn sóng" },
  { value: "pack", label: "Đóng gói / đóng chai – ép lại rồi bật ra" },
];

const PH = "Có thể dùng {name}, {notes}, {description}, {top}, {heart}, {base} (tên, ghi chú, mô tả, hương đầu/giữa/cuối của sản phẩm đang xem)";

export const detailStepsField: Field = {
  kind: "list",
  key: "steps",
  label: "Các thuộc tính (nút vòng cung)",
  itemLabel: "Thuộc tính",
  min: 1,
  max: 6,
  fields: [
    { kind: "text", key: "label", label: "Tên nút", max: 24 },
    { kind: "text", key: "value", label: "Dòng nhỏ dưới tên nút", max: 60, optional: true, hint: PH },
    { kind: "text", key: "title", label: "Tiêu đề lớn", max: 60, hint: PH },
    { kind: "text", key: "text", label: "Đoạn chữ", max: 300, multiline: true, hint: PH },
    { kind: "select", key: "effect", label: "Hiệu ứng khi chuyển tới", options: EFFECT_OPTIONS },
    { kind: "image", key: "image", label: "Ảnh riêng cho thuộc tính này", optional: true, hint: "Để trống: dùng ảnh của sản phẩm đang xem" },
  ],
};

type Pair = { vi: DetailStep[]; en: DetailStep[] };

/** Nội dung mặc định theo loại cửa hàng */
export const DETAIL_DEFAULTS: Record<"SNACK" | "PERFUME", Pair> = {
  SNACK: {
    vi: [
    { label: "Hương vị", value: "{notes}", title: "{name}", text: "{description}", effect: "flavor", image: "" },
    { label: "Củ khoai", value: "Khoai Đà Lạt", title: "Khoai Đà Lạt", text: "Khoai tây trồng trên cao nguyên Đà Lạt, chọn củ chắc, nhiều bột, rửa sạch và giữ lớp vỏ thật mỏng.", effect: "potato", image: "" },
    { label: "Cắt lát", value: "Mỏng 1,4 mm", title: "Cắt mỏng như giấy", text: "Mỗi lát dày đúng 1,4 mm, đủ mỏng để giòn vỡ ngay miếng cắn đầu tiên.", effect: "slice", image: "" },
    { label: "Chiên", value: "Nhiệt thấp · ráo dầu", title: "Chiên vàng giòn", text: "Chiên ở nhiệt độ thấp rồi vớt ráo dầu, để lát nào cũng vàng đều mà không ngấy.", effect: "fry", image: "" },
    { label: "Rắc vị", value: "Rắc 2 lần", title: "Rắc vị thật đậm", text: "Rắc {notes} hai lần lúc lát khoai còn ấm, bám đều tới tận lát cuối gói.", effect: "season", image: "" },
    { label: "Đóng gói", value: "Khí nitơ giữ giòn", title: "Khoá độ giòn", text: "Đóng gói ngay khi nguội, bơm khí nitơ để {name} tới tay bạn vẫn giòn như vừa ra lò.", effect: "pack", image: "" },
    ],
    en: [
    { label: "Flavor", value: "{notes}", title: "{name}", text: "{description}", effect: "flavor", image: "" },
    { label: "The potato", value: "Da Lat potatoes", title: "Da Lat potatoes", text: "Grown on the Da Lat highlands, picked firm and starchy, washed and left with a paper-thin skin.", effect: "potato", image: "" },
    { label: "The slice", value: "1.4 mm thin", title: "Cut paper-thin", text: "Every slice is exactly 1.4 mm, thin enough to shatter on the very first bite.", effect: "slice", image: "" },
    { label: "The fry", value: "Low heat · drained", title: "Fried golden", text: "Fried low and slow, then drained, so every chip turns evenly golden without the grease.", effect: "fry", image: "" },
    { label: "Seasoning", value: "Seasoned twice", title: "Seasoned loud", text: "{notes}, dusted on twice while the chips are still warm, all the way to the last chip.", effect: "season", image: "" },
    { label: "The bag", value: "Nitrogen-sealed", title: "Crunch, locked in", text: "Bagged as soon as they cool and flushed with nitrogen, so {name} reaches you as crisp as it left the fryer.", effect: "pack", image: "" },
    ],
  },
  PERFUME: {
    vi: [
      { label: "Mùi hương", value: "{notes}", title: "{name}", text: "{description}", effect: "flavor", image: "" },
      { label: "Hương đầu", value: "{top}", title: "Hương đầu", text: "Những phút đầu sau khi xịt: {top}. Tươi, sáng và bay nhanh.", effect: "mist", image: "" },
      { label: "Hương giữa", value: "{heart}", title: "Trái tim mùi hương", text: "Khi hương đầu lắng xuống, {heart} mở ra và giữ nhịp cho cả ngày.", effect: "bloom", image: "" },
      { label: "Hương cuối", value: "{base}", title: "Lắng lại trên da", text: "{base} đọng lại nhiều giờ, ấm và gần da.", effect: "amber", image: "" },
      { label: "Pha & ủ", value: "Mẻ nhỏ", title: "Pha từng mẻ nhỏ", text: "Tinh dầu được pha theo mẻ nhỏ và ủ cho các tầng hương hoà vào nhau trước khi đóng chai.", effect: "drop", image: "" },
      { label: "Đóng chai", value: "Kiểm từng lọ", title: "Đóng chai", text: "Lọc trong, đóng chai và kiểm tra từng lọ trước khi tới tay bạn.", effect: "pack", image: "" },
    ],
    en: [
      { label: "The scent", value: "{notes}", title: "{name}", text: "{description}", effect: "flavor", image: "" },
      { label: "Top notes", value: "{top}", title: "Top notes", text: "The first minutes after you spray: {top}. Fresh, bright and fleeting.", effect: "mist", image: "" },
      { label: "Heart notes", value: "{heart}", title: "The heart", text: "As the top settles, {heart} opens up and carries the day.", effect: "bloom", image: "" },
      { label: "Base notes", value: "{base}", title: "Close to the skin", text: "{base} lingers for hours, warm and intimate.", effect: "amber", image: "" },
      { label: "Blend & rest", value: "Small batches", title: "Blended in small batches", text: "Oils are blended in small batches and left to rest so the layers melt together before bottling.", effect: "drop", image: "" },
      { label: "Bottling", value: "Checked by hand", title: "Bottled", text: "Filtered, bottled and checked one by one before it reaches you.", effect: "pack", image: "" },
    ],
  },
};
