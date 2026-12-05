import type { Locale } from "./config";

const vi = {
  nav: {
    collection: "Bộ sưu tập",
    cart: "Giỏ hàng",
    language: "Ngôn ngữ",
    home: "Trang chủ",
  },
  hero: {
    dragHint: "Kéo để xoay chai",
  },
  collection: {
    from: "Từ",
    viewDetails: "Xem chi tiết",
  },
  finder: {
    result: "Gợi ý dành cho bạn",
    emptyTitle: "Chọn một tâm trạng để nhận gợi ý.",
    emptyText: "Mỗi tâm trạng dẫn tới một sản phẩm phù hợp trong bộ sưu tập.",
  },
  newsletter: {
    email: "Email của bạn",
    submit: "Đăng ký",
    success: "Cảm ơn bạn! Chúng tôi sẽ gửi tin sớm.",
    error: "Email chưa hợp lệ, vui lòng thử lại.",
  },
  footer: {
    explore: "Khám phá",
    contact: "Liên hệ",
  },
  product: {
    size: "Dung tích",
    sizeNotes: { 10: "Bản du lịch", 50: "Phổ biến nhất", 100: "Bản lớn" } as Record<number, string>,
    outOfStock: "Hết hàng",
    lowStock: "Chỉ còn {n} chai",
    engraveTitle: "Khắc tên lên nhãn",
    engraveSub: "Xem trước ngay trên chai 3D",
    engraveLabel: "Tên hoặc lời nhắn",
    engravePlaceholder: "Ví dụ: Mai Anh",
    engraveHint: "tối đa {n} ký tự",
    giftTitle: "Gói quà cao cấp",
    giftSub: "Hộp quà thủ công kèm thiệp viết tay (+{fee})",
    decrease: "Giảm số lượng",
    increase: "Tăng số lượng",
    addToCart: "Thêm vào giỏ hàng",
    added: "Đã thêm vào giỏ hàng",
    viewCart: "Xem giỏ hàng",
    perks: ["Giao hàng toàn quốc", "Thanh toán COD, chuyển khoản QR, VNPay", "Tư vấn riêng qua Zalo"],
    pyramidEyebrow: "Tháp hương",
    pyramidTitle: "Ba tầng của một ký ức",
    pyramidText:
      "Mỗi mùi hương thay đổi theo thời gian trên da. Hương đầu tạo ấn tượng ban đầu, hương giữa là linh hồn của chai, còn hương cuối là dư âm ở lại lâu nhất.",
    tiers: {
      top: { label: "Hương đầu", when: "Vài phút đầu" },
      heart: { label: "Hương giữa", when: "Sau khoảng 30 phút" },
      base: { label: "Hương cuối", when: "Ở lại nhiều giờ" },
    },
    detailsTitle: "Thông tin chi tiết",
    details: [
      { title: "Cách sử dụng", body: "Xịt lên cổ tay, sau tai hoặc cổ từ khoảng cách 15–20 cm.\nKhông chà xát sau khi xịt để giữ trọn tầng hương." },
      { title: "Giao hàng & đổi trả", body: "Giao hàng toàn quốc. Miễn phí giao hàng cho đơn từ {free}.\nSản phẩm khắc tên không áp dụng đổi trả." },
      { title: "Bảo quản", body: "Để nơi khô thoáng, tránh ánh nắng trực tiếp và nhiệt độ cao.\nĐậy nắp sau khi dùng." },
    ],
    related: "Có thể bạn cũng thích",
  },
  cart: {
    title: "Giỏ hàng",
    empty: "Giỏ hàng đang trống.",
    continue: "Tiếp tục mua sắm",
    engraving: "Khắc",
    giftWrap: "Gói quà",
    remove: "Xoá",
    subtotal: "Tạm tính",
    giftFee: "Phí gói quà",
    shipping: "Phí giao hàng",
    free: "Miễn phí",
    total: "Tổng cộng",
    freeShippingHint: "Mua thêm {amount} để được miễn phí giao hàng.",
    checkout: "Thanh toán",
  },
  checkout: {
    title: "Thanh toán",
    contact: "Thông tin nhận hàng",
    name: "Họ và tên",
    phone: "Số điện thoại",
    email: "Email",
    address: "Địa chỉ (số nhà, đường, phường/xã)",
    province: "Tỉnh / Thành phố",
    note: "Ghi chú cho đơn hàng (không bắt buộc)",
    payment: "Phương thức thanh toán",
    methods: {
      COD: { label: "Thanh toán khi nhận hàng (COD)", hint: "Trả tiền mặt cho nhân viên giao hàng." },
      BANK_TRANSFER: { label: "Chuyển khoản ngân hàng (QR)", hint: "Quét mã VietQR sau khi đặt hàng." },
      VNPAY: { label: "VNPay", hint: "Thẻ ATM, Visa/Master, ví VNPay." },
    },
    summary: "Đơn hàng của bạn",
    placeOrder: "Đặt hàng",
    placing: "Đang đặt hàng…",
    errorGeneric: "Không đặt được đơn hàng. Vui lòng thử lại.",
    errors: {
      customerName: "Vui lòng nhập họ tên",
      phone: "Số điện thoại chưa hợp lệ",
      email: "Email chưa hợp lệ",
      address: "Vui lòng nhập địa chỉ",
      province: "Vui lòng nhập tỉnh / thành phố",
    },
  },
  success: {
    title: "Cảm ơn bạn đã đặt hàng!",
    code: "Mã đơn hàng",
    codText: "Chúng tôi sẽ gọi xác nhận đơn trong thời gian sớm nhất. Bạn thanh toán khi nhận hàng.",
    bankText: "Vui lòng quét mã QR bên dưới để chuyển khoản. Nội dung chuyển khoản là mã đơn hàng.",
    paid: "Đơn hàng đã được thanh toán thành công.",
    failed: "Thanh toán chưa thành công. Bạn có thể liên hệ với chúng tôi để được hỗ trợ.",
    items: "Sản phẩm",
    back: "Về trang chủ",
    notFound: "Không tìm thấy đơn hàng.",
  },
};

export type Dictionary = typeof vi;

const en: Dictionary = {
  nav: {
    collection: "Collection",
    cart: "Cart",
    language: "Language",
    home: "Home",
  },
  hero: {
    dragHint: "Drag to rotate",
  },
  collection: {
    from: "From",
    viewDetails: "View details",
  },
  finder: {
    result: "Recommended for you",
    emptyTitle: "Pick a mood to get your recommendation.",
    emptyText: "Each mood leads to a matching product in the collection.",
  },
  newsletter: {
    email: "Your email",
    submit: "Subscribe",
    success: "Thank you! We will be in touch soon.",
    error: "Please enter a valid email.",
  },
  footer: {
    explore: "Explore",
    contact: "Contact",
  },
  product: {
    size: "Size",
    sizeNotes: { 10: "Travel", 50: "Most loved", 100: "Large" },
    outOfStock: "Out of stock",
    lowStock: "Only {n} left",
    engraveTitle: "Engrave the label",
    engraveSub: "Preview it live on the 3D bottle",
    engraveLabel: "Name or message",
    engravePlaceholder: "e.g. Mai Anh",
    engraveHint: "up to {n} characters",
    giftTitle: "Luxury gift wrapping",
    giftSub: "Handmade gift box with a handwritten card (+{fee})",
    decrease: "Decrease quantity",
    increase: "Increase quantity",
    addToCart: "Add to cart",
    added: "Added to your cart",
    viewCart: "View cart",
    perks: ["Nationwide delivery", "Pay by COD, QR transfer or VNPay", "Private advice on Zalo"],
    pyramidEyebrow: "Fragrance pyramid",
    pyramidTitle: "Three layers of a memory",
    pyramidText:
      "Every scent changes on the skin over time. Top notes make the first impression, heart notes are the soul of the bottle, and base notes are the trail that stays longest.",
    tiers: {
      top: { label: "Top notes", when: "The first minutes" },
      heart: { label: "Heart notes", when: "After about 30 minutes" },
      base: { label: "Base notes", when: "Lingers for hours" },
    },
    detailsTitle: "Details",
    details: [
      { title: "How to wear", body: "Spray on wrists, behind the ears or on the neck from 15–20 cm away.\nDo not rub, so every layer of the scent can unfold." },
      { title: "Shipping & returns", body: "Nationwide delivery. Free shipping on orders from {free}.\nEngraved bottles cannot be returned." },
      { title: "Care", body: "Keep in a cool, dry place away from direct sunlight and heat.\nClose the cap after use." },
    ],
    related: "You may also like",
  },
  cart: {
    title: "Your cart",
    empty: "Your cart is empty.",
    continue: "Continue shopping",
    engraving: "Engraving",
    giftWrap: "Gift wrapped",
    remove: "Remove",
    subtotal: "Subtotal",
    giftFee: "Gift wrapping",
    shipping: "Shipping",
    free: "Free",
    total: "Total",
    freeShippingHint: "Add {amount} more for free shipping.",
    checkout: "Checkout",
  },
  checkout: {
    title: "Checkout",
    contact: "Delivery details",
    name: "Full name",
    phone: "Phone number",
    email: "Email",
    address: "Address (street, ward)",
    province: "Province / City",
    note: "Order note (optional)",
    payment: "Payment method",
    methods: {
      COD: { label: "Cash on delivery (COD)", hint: "Pay the courier in cash." },
      BANK_TRANSFER: { label: "Bank transfer (QR)", hint: "Scan the VietQR code after placing your order." },
      VNPAY: { label: "VNPay", hint: "ATM card, Visa/Master, VNPay wallet." },
    },
    summary: "Your order",
    placeOrder: "Place order",
    placing: "Placing order…",
    errorGeneric: "We could not place your order. Please try again.",
    errors: {
      customerName: "Please enter your name",
      phone: "Please enter a valid phone number",
      email: "Please enter a valid email",
      address: "Please enter your address",
      province: "Please enter your province or city",
    },
  },
  success: {
    title: "Thank you for your order!",
    code: "Order number",
    codText: "We will call you shortly to confirm. You pay when the order arrives.",
    bankText: "Please scan the QR code below to pay. Use your order number as the transfer note.",
    paid: "Your payment was successful.",
    failed: "The payment did not go through. Please contact us for help.",
    items: "Items",
    back: "Back to home",
    notFound: "Order not found.",
  },
};

const dictionaries: Record<Locale, Dictionary> = { vi, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

/** "Chỉ còn {n} chai" + {n: 3} → "Chỉ còn 3 chai" */
export function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`));
}
