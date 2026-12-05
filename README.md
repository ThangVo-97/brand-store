# brand-store

Bộ khung (starter kit) để dựng nhanh website bán hàng cao cấp: song ngữ Việt/Anh, sản phẩm 3D xoay được, khắc tên xem trước trực tiếp, giỏ hàng, thanh toán (COD, chuyển khoản VietQR, VNPay) và trang quản trị.

Thương hiệu demo đi kèm là **Maison** – nước hoa niche. Thương hiệu (tên, màu, font, liên hệ, SEO) và các khối trên trang chủ được lưu trong database và chỉnh ngay trong **admin → Giao diện**, không cần sửa code hay deploy lại.

## Tạo web mới từ bộ khung

| Việc cần đổi | Ở đâu |
| --- | --- |
| Tên, chữ logo, tiền tố mã đơn, dòng sản phẩm, màu, font, liên hệ, SEO | Admin → Giao diện → Thương hiệu |
| Các khối trên trang chủ: thêm, bớt, sắp xếp, nội dung vi/en, menu | Admin → Giao diện → Landing page |
| Sản phẩm: thêm, sửa, xoá, sắp xếp, giá, tồn kho | Admin → Sản phẩm (dữ liệu mẫu ban đầu: `prisma/seed.ts`) |
| Phí giao hàng, phí gói quà, độ dài chữ khắc | `src/lib/config.ts` |
| Chữ giao diện chung (nút, form, giỏ hàng) | `src/lib/i18n/dictionaries.ts` |

Các bước:
1. Copy cả thư mục (hoặc dùng repo này làm GitHub template), đổi `name` trong `package.json`.
2. (Không bắt buộc) Sửa sản phẩm mẫu trong `prisma/seed.ts`, hoặc nhập trực tiếp trong admin sau.
3. Tạo database mới, điền `.env`, chạy migrate + seed (phần dưới).
4. Vào `/admin/appearance`: nhập file thương hiệu có sẵn, hoặc sửa từ bộ mẫu Maison.
5. Nếu sản phẩm không phải chai nước hoa: dáng 3D nằm ở `src/components/three/Bottle.tsx`, hình minh hoạ 2D ở `src/components/BottleIllustration.tsx`. Có thể thay bằng mô hình `.glb` (xem cuối file).

## Thư viện khối & đổi thương hiệu

**Thư viện khối.** Trang chủ ghép từ các khối: Hero 3D, Dải chữ chạy, Bộ sưu tập, Gợi ý theo tâm trạng, Câu chuyện & các bước, Dịch vụ, Đoạn văn, Banner kêu gọi, Câu hỏi thường gặp. Mỗi khối có nội dung vi/en riêng, cài đặt nền/căn chữ, anchor (`#collection`) và nhãn menu. Khối có nhãn menu tự hiện trên header và chân trang.

**Đổi thương hiệu.** Trong Giao diện → Thương hiệu → "Đổi thương hiệu":
- *Tải file JSON*: xuất toàn bộ thương hiệu, landing page và sản phẩm hiện tại.
- *Nhập file*: thay toàn bộ bằng file của brand khác (file được kiểm tra kỹ trước khi áp dụng). Tuỳ chọn "Nhập cả sản phẩm": khớp theo slug, tồn kho hiện có được giữ nguyên, sản phẩm không có trong file bị ẩn chứ không xoá.
- *Bộ mẫu có sẵn*: quay về Maison. Thêm bộ mẫu mới trong `src/site/presets/`.

Đơn hàng không nằm trong file thương hiệu.

**Thêm loại khối mới:** khai báo ô nhập và nội dung mẫu trong `src/site/sections/library.ts`, viết giao diện trong `src/site/sections/render.tsx`. Form admin và phần kiểm tra dữ liệu tự sinh từ khai báo ô nhập.

## Công nghệ

| Phần | Công nghệ |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Giao diện | Tailwind CSS 4, GSAP + ScrollTrigger, Lenis (cuộn mượt) |
| 3D | three.js, React Three Fiber, drei |
| Dữ liệu | PostgreSQL, Prisma 7 (driver adapter `pg`) |
| Trạng thái | Zustand (giỏ hàng lưu ở localStorage) |
| Kiểm tra dữ liệu | Zod |

## Tính năng

**Khách hàng**
- Trang chủ: hero có chai 3D lơ lửng nghiêng theo chuột, dải chữ chạy, hiệu ứng hiện dần khi cuộn.
- Bộ sưu tập lấy từ database, giá "từ …" theo dung tích rẻ nhất.
- Scent Finder: chọn tâm trạng → gợi ý mùi hương.
- Trang sản phẩm: chai 3D xoay 360° (4 dáng chai: vuông, trụ, cắt mặt, bầu tròn), chọn dung tích, **khắc tên hiển thị ngay trên nhãn 3D**, gói quà, tháp hương, thông tin chi tiết, sản phẩm liên quan, dữ liệu có cấu trúc (JSON-LD) cho SEO.
- Giỏ hàng: gộp dòng theo dung tích + chữ khắc + gói quà, tự tính phí giao hàng và gợi ý mức miễn phí ship.
- Thanh toán: kiểm tra form (số điện thoại Việt Nam), COD, chuyển khoản qua mã VietQR, VNPay.
- Song ngữ `/vi` và `/en`, tự chọn theo trình duyệt và nhớ lựa chọn.

**Quản trị (`/admin`)**
- Đăng nhập bằng mật khẩu, phiên lưu trong cookie có ký HMAC.
- Danh sách đơn: lọc theo trạng thái, tìm theo mã đơn / số điện thoại / tên, thống kê nhanh.
- Chi tiết đơn: cập nhật trạng thái và tình trạng thanh toán; huỷ đơn tự hoàn lại tồn kho, mở lại đơn đã huỷ thì trừ tồn kho lại.
- Sản phẩm: thêm/sửa/xoá, sắp xếp, nội dung vi/en, dáng chai, màu (xem trước trực tiếp), các dung tích với giá và tồn kho; sửa nhanh giá/tồn kho ở danh sách. Sản phẩm đã có đơn không xoá được (ẩn thay vì xoá); sửa tồn kho đúng lúc có đơn mới sẽ được báo thay vì ghi đè.
- Giao diện: thương hiệu (tên, màu, font, liên hệ, SEO) và thư viện khối landing page; xuất/nhập file để đổi thương hiệu.

**An toàn dữ liệu**
- Server luôn tính lại giá từ database, không tin giá client gửi lên.
- Trừ tồn kho có điều kiện trong transaction, không bán vượt số lượng.
- Chữ ký VNPay được kiểm tra ở cả Return URL và IPN.

## Chạy trên máy

Yêu cầu: Node.js 20+ và PostgreSQL 14+.

```bash
# 1. Cài thư viện
npm install

# 2. Tạo file môi trường rồi sửa DATABASE_URL, ADMIN_PASSWORD, ADMIN_SECRET
cp .env.example .env

# 2b. Chưa có PostgreSQL? Chạy bằng Docker (khớp DATABASE_URL mặc định)
docker compose up -d

# 3. Tạo bảng trong database (lần đầu) và nạp dữ liệu mẫu
npx prisma migrate dev --name init
npm run db:seed

# 4. Chạy
npm run dev
```

Mở http://localhost:3000 (tự chuyển sang `/vi`). Trang quản trị ở http://localhost:3000/admin.

> Giá trong `prisma/seed.ts` là **giá mẫu** để demo, sửa lại trong trang admin hoặc ngay trong file seed.

## Biến môi trường

| Biến | Bắt buộc | Ý nghĩa |
| --- | --- | --- |
| `DATABASE_URL` | Có | Chuỗi kết nối PostgreSQL |
| `NEXT_PUBLIC_SITE_URL` | Có khi deploy | Địa chỉ website, dùng cho SEO và link trả về của VNPay |
| `ADMIN_PASSWORD` | Có | Mật khẩu trang admin |
| `ADMIN_SECRET` | Có | Chuỗi ngẫu nhiên ≥ 32 ký tự để ký cookie admin |
| `BANK_BIN`, `BANK_ACCOUNT_NO`, `BANK_ACCOUNT_NAME` | Không | Bật chuyển khoản VietQR (BIN: Vietcombank 970436, Techcombank 970407…) |
| `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET`, `VNPAY_URL` | Không | Bật VNPay. Đăng ký sandbox tại sandbox.vnpayment.vn |
| `CRON_SECRET` | Có khi bật VNPay / chuyển khoản | Bảo vệ job huỷ đơn quá hạn `/api/cron/expire-orders` |

Phương thức thanh toán chỉ hiện khi biến môi trường tương ứng được điền.

Phí giao hàng, mức miễn phí ship, phí gói quà, độ dài chữ khắc, thời hạn giữ hàng cho đơn chưa thanh toán: chỉnh trong `src/lib/config.ts`.

## Cấu trúc thư mục

```
prisma/
  schema.prisma          Bảng: Product, Variant, Order, OrderItem, Subscriber, SiteSettings, LandingSection
  seed.ts                4 sản phẩm mẫu × 3 dung tích + thương hiệu mẫu (lần đầu)
src/
  app/
    [locale]/            Trang khách (vi/en): trang chủ, sản phẩm, giỏ hàng, thanh toán
    admin/               Trang quản trị + server actions (appearance/: thương hiệu, landing page)
    api/                 orders, newsletter, payments/vnpay/{return,ipn}, cron/expire-orders
  components/
    three/               Chai 3D (Bottle.tsx) và cảnh (BottleCanvas.tsx)
    …                    Header, footer, giỏ hàng, form thanh toán, hiệu ứng
  lib/
    i18n/                Từ điển vi/en
    cart-store.ts        Giỏ hàng (Zustand)
    orders.ts            Tạo đơn, trừ/hoàn tồn kho
    vnpay.ts             Tạo URL và xác minh chữ ký VNPay
    admin-auth.ts        Phiên đăng nhập admin
  site/
    brand-schema.ts      Cấu trúc thương hiệu, danh sách font, sinh CSS màu
    sections/            Thư viện khối: library.ts (ô nhập, nội dung mẫu), render.tsx (giao diện)
    presets/             Bộ mẫu thương hiệu (Maison)
    site.ts              Đọc/ghi thương hiệu và khối từ database
  brand/theme.css        Biến màu/font mặc định cho Tailwind (admin dùng màu này)
  middleware.ts          Chuyển hướng ngôn ngữ, chặn /admin khi chưa đăng nhập
```

## Deploy

**Vercel + Neon/Supabase (PostgreSQL)**
1. Tạo database PostgreSQL, lấy chuỗi kết nối.
2. Import repo vào Vercel, điền các biến môi trường ở trên.
3. Chạy migration lên database production: `npx prisma migrate deploy` (từ máy của bạn với `DATABASE_URL` production, hoặc thêm vào bước build).
4. Nạp dữ liệu mẫu nếu muốn: `npm run db:seed`.
5. Nếu dùng VNPay: khai báo IPN URL `https://<domain>/api/payments/vnpay/ipn` trong trang merchant.
6. Nếu dùng VNPay hoặc chuyển khoản: đặt `CRON_SECRET` và gọi `GET /api/cron/expire-orders` định kỳ (khoảng 15 phút/lần) với header `Authorization: Bearer <CRON_SECRET>`. Job huỷ đơn VNPay quá 30 phút và đơn chuyển khoản quá 48 giờ chưa thanh toán, rồi hoàn tồn kho. Trên Vercel: thêm `"crons": [{ "path": "/api/cron/expire-orders", "schedule": "*/15 * * * *" }]` vào `vercel.json`.

## Gợi ý phát triển tiếp

- Mô hình 3D thật (file `.glb` dựng bằng Blender) thay cho chai dựng bằng code: dùng `useGLTF` của drei trong `Bottle.tsx`.
- Ảnh và video sản phẩm thật cho trang chủ.
- Gửi email xác nhận đơn (Resend, Nodemailer).
- Đặt lịch hẹn tại boutique, mã giảm giá, MoMo.
- Thêm trang quản lý sản phẩm đầy đủ (tạo mới, sửa mô tả, upload ảnh).
