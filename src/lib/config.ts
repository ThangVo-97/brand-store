/** Các con số kinh doanh – chỉnh tại đây. Đơn vị: VNĐ. */
export const SHOP = {
  /** Phí giao hàng tiêu chuẩn */
  shippingFee: 35_000,
  /** Miễn phí giao hàng khi tạm tính từ mức này trở lên */
  freeShippingFrom: 2_000_000,
  /** Phí gói quà cho mỗi sản phẩm */
  giftWrapFee: 150_000,
  /** Số ký tự tối đa khi khắc tên */
  engravingMaxLength: 14,
  /** Số lượng tối đa của một dòng trong giỏ */
  maxQtyPerLine: 9,
  /** Link thanh toán VNPay hết hạn sau số phút này */
  vnpayLinkMinutes: 15,
  /** Đơn VNPay chưa thanh toán sau số phút này sẽ bị huỷ, hoàn tồn kho */
  unpaidVnpayMinutes: 30,
  /** Đơn chuyển khoản chưa thanh toán sau số giờ này sẽ bị huỷ, hoàn tồn kho */
  unpaidBankTransferHours: 48,
} as const;

/** Phí ship tính trên tiền hàng sau giảm giá combo */
export function calcShipping(merchandise: number) {
  return merchandise >= SHOP.freeShippingFrom ? 0 : SHOP.shippingFee;
}
