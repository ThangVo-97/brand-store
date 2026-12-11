# brand-store

Bộ khung (starter kit) để dựng nhanh website bán hàng cao cấp: song ngữ Việt/Anh, sản phẩm 3D xoay được, khắc tên xem trước trực tiếp, giỏ hàng, thanh toán (COD, chuyển khoản VietQR, VNPay) và trang quản trị.

Thương hiệu demo đi kèm là **Maison** – nước hoa niche. Thương hiệu (tên, màu, font, liên hệ, SEO) và các khối trên trang chủ được lưu trong database và chỉnh ngay trong **admin → Giao diện**, không cần sửa code hay deploy lại.

## Tạo web mới từ bộ khung

| Việc cần đổi | Ở đâu |
| --- | --- |
| Tên, chữ logo, tiền tố mã đơn, dòng sản phẩm, màu, font, liên hệ, SEO | Admin → Giao diện → Thương hiệu |
| Landing page: trang chủ, trang chiến dịch, bản nháp; khối của từng trang, nội dung vi/en, menu | Admin → Giao diện → Landing pages |
| Template: bố cục dùng chung, mỗi trang chỉ thay hình & chữ; thương hiệu riêng từng trang | Admin → Giao diện → Templates |
| Sản phẩm: thêm, sửa, xoá, sắp xếp, giá, tồn kho | Admin → Sản phẩm (dữ liệu mẫu ban đầu: `prisma/seed.ts`) |
| Phí giao hàng, phí gói quà, độ dài chữ khắc | `src/lib/config.ts` |
| Chữ giao diện chung (nút, form, giỏ hàng) | `src/lib/i18n/dictionaries.ts` |

Các bước:
1. Copy cả thư mục (hoặc dùng repo này làm GitHub template), đổi `name` trong `package.json`.
2. (Không bắt buộc) Sửa sản phẩm mẫu trong `prisma/seed.ts`, hoặc nhập trực tiếp trong admin sau.
3. Tạo database mới, điền `.env`, chạy migrate + seed (phần dưới).
4. Vào `/admin/appearance`: nhập file thương hiệu có sẵn, hoặc sửa từ bộ mẫu Maison.
5. Tải ảnh chụp thật cho từng sản phẩm ở admin → Sản phẩm (web không còn tự vẽ chai/gói).

## Nhiều cửa hàng

Một bộ code, một admin, một database chạy được nhiều cửa hàng. Mỗi cửa hàng có thương hiệu, landing page, sản phẩm, giỏ hàng, đơn hàng và danh sách nhận tin riêng. Template và ảnh tải lên dùng chung.

- **Đường dẫn:** cửa hàng chính ở `/vi`, `/en`; cửa hàng khác ở `/<slug>/vi` (ví dụ `/gion/vi`, `/gion/vi/products/ot-cay`, `/gion/vi/p/<trang>`). Middleware đổi sang route nội bộ `/s/<store>/<locale>/…` (`_` = cửa hàng chính).
- **Admin → Cửa hàng:** mở cửa hàng mới từ bộ mẫu (thương hiệu + trang chủ + sản phẩm mẫu), đổi tên / đường dẫn, cài combo, xoá cửa hàng chưa có đơn.
- **Ô "Cửa hàng" trên thanh admin:** chọn cửa hàng đang quản lý. Đơn hàng, Sản phẩm, Giao diện (thương hiệu, landing page, xuất/nhập file) đều theo cửa hàng đang chọn.
- **Loại hàng:** nước hoa (form có dáng chai, tháp hương, đơn vị ml) hoặc snack (ảnh gói, màu gói, đơn vị g, header/footer kiểu pop, trang sản phẩm riêng).
- **Combo:** mỗi cửa hàng đặt "đủ N sản phẩm trong một combo thì giảm X đ" (X = 0 là tắt). Khối "Combo tự chọn" thêm cả combo vào giỏ; server kiểm lại số gói từng combo và tự tính giảm giá (`Order.discount`).

### Bộ mẫu "Giòn" – snack khoai tây

Thương hiệu giả định, giao diện kiểu pop. Gồm 9 vị mẫu (52 g / 150 g) và trang chủ ghép từ các khối snack (sửa chữ trong admin như mọi khối khác):

| Khối | Làm gì |
| --- | --- |
| Snack · Màn mở đầu | Lát khoai rơi, đếm 0 → 100, nút bỏ qua; mặc định chỉ hiện lần đầu mỗi phiên |
| Snack · Hero vòng cung | Gói xếp quạt, nền đổi theo màu gói; tự chạy, vuốt, phím ←/→ |
| Snack · Bên trong gói | Cuộn: gói lật/xoay, số bước rất to, chấm chú thích (`Tên \| mô tả`) |
| Snack · Gói nổ tung | Cuộn: gói rung rồi nổ thành lát khoai (canvas), bộ đếm "lát / giây" |
| Snack · Bức tường vị | Thẻ vị nghiêng theo chuột, nút + cho gói bay vào giỏ |
| Snack · Combo tự chọn | Kéo/bấm gói vào khay; đủ gói thì thêm combo với giá giảm |
| Snack · Kệ vị | Kệ ngang treo gói, lướt bằng thanh thước |
| Snack · Đăng ký nhận tin | Ô email lưu vào người đăng ký của cửa hàng |

Mọi sản phẩm (nước hoa và snack) hiển thị bằng **ảnh chụp thật** tải lên ở admin → Sản phẩm → "Ảnh sản phẩm". Chưa có ảnh thì web hiện khung "Chưa có ảnh" (không còn hình chai/gói tự vẽ). Header có nút âm thanh (mặc định tắt): bật lên sẽ có tiếng "rộp" khi thêm vào giỏ. Mọi chuyển động tắt khi máy bật "giảm chuyển động".

### Ảnh mẫu

Sản phẩm mẫu đi kèm ảnh tạm trong `public/assets/products/<slug>.jpg`, tự nạp vào kho ảnh khi seed / mở cửa hàng từ bộ mẫu. Sản phẩm đã có trong database mà chưa có ảnh: `npx tsx prisma/attach-sample-images.ts`. Hãy thay bằng ảnh thật của bạn trong admin. Tất cả ảnh mẫu đều cho phép dùng thương mại, không có logo hãng:

| Ảnh | Nguồn | Giấy phép |
| --- | --- | --- |
| ember-no-1 | WordPress Photo Directory – "Premium Perfume" | CC0 |
| velvet-smoke | WordPress Photo Directory – "A sleek, modern perfume bottle…" | CC0 |
| white-lotus | WordPress Photo Directory – "A clear glass bottle partially filled with liquid" | CC0 |
| saigon-rain | Wikimedia Commons – "Malachite Glass Scent Perfume Bottle by Curt Schlevogt Gablonz 01" | Phạm vi công cộng |
| ot-cay, tom-cay | WordPress Photo Directory – "Close up of some potato chips. The chips have ridges." | CC0 |
| muoi-bien, du-vi | Wikimedia Commons – "Potato-Chips.jpg" (Evan-Amos) | Phạm vi công cộng |
| kem-chua-hanh, rong-bien | Wikimedia Commons – "Culprit Restaurant handmade chips" | CC0 |
| pho-mai | Wikimedia Commons – "Potato chips - Massachusetts" (Daderot) | CC0 |
| muoi-tieu-chanh, bbq-khoi, `public/assets/snack/chips-pile.png` | Wikimedia Commons – "Wavy potato chips" | CC0 |

Không dùng ảnh bao bì / chai của hãng khác (Lay's, Calbee, Dior…) trên web public: đó là thương hiệu của họ. **Trước khi public:** vào admin → Sản phẩm kiểm tra từng sản phẩm, thay mọi ảnh tạm (kể cả ảnh bao bì hãng khác chỉ dùng thử trên máy, nằm trong database chứ không nằm trong code) bằng ảnh sản phẩm của bạn.

## Thư viện khối & đổi thương hiệu

**Landing pages.** Website có nhiều landing page, mỗi trang ghép từ các khối trong thư viện:
- Một trang được chọn làm **trang chủ** (`/vi`, `/en`). Menu header/footer lấy từ các khối có nhãn menu của trang chủ.
- Trang khác chạy ở `/vi/p/<slug>` khi **đang chạy**, hoặc để **nháp** – chỉ admin đang đăng nhập xem trước được (có dải "Bản nháp" ở đầu trang).
- Tạo trang trống hoặc nhân bản từ trang có sẵn; đổi trang chủ bằng một nút (trang nháp tự được xuất bản). Mỗi trang có SEO riêng.
- Cách dùng gợi ý: nhân bản trang chủ → sửa thành bố cục mới (Tết, Sale…) ở dạng nháp → xem trước → "Đặt làm trang chủ". Trang chủ cũ vẫn giữ lại để quay về.

**Templates – một bố cục, nhiều trang.** Ví dụ trang cho hãng laptop và trang cho hãng điện thoại cùng bố cục:
1. Giao diện → Templates → tạo template (có sẵn mẫu "Ra mắt sản phẩm công nghệ"). Template giữ **bố cục**: các khối, thứ tự, nền, số cột, anchor/menu, và **nội dung mẫu**.
2. Landing pages → Tạo trang mới → chọn template. Trang chỉ có màn **Hình & chữ**: mọi khối trên một form, vi/en, tải ảnh lên ngay trong form.
3. Mở "Thương hiệu của trang" để đặt tên hãng, logo, màu, font, liên hệ và nút trên header. Trang có thương hiệu riêng dùng header/footer kiểu landing (không có giỏ hàng); menu lấy từ các khối có nhãn menu của trang.
4. Sửa bố cục template → mọi trang dùng nó đổi theo. Khối trang chưa điền dùng nội dung mẫu của template. Muốn một trang khác bố cục: "Tách khỏi template" (trang thành trang tự do, giữ nguyên hình & chữ).

**Ảnh.** Tải lên trong admin (PNG, JPG, WEBP, GIF, AVIF; tối đa 5 MB; không nhận SVG), lưu trong PostgreSQL và phục vụ tại `/media/<id>` (cache 1 năm). Phù hợp vài trăm ảnh; nhiều hơn nên chuyển sang S3/R2. Bản tiếng Anh để trống ảnh → dùng ảnh bản tiếng Việt.

**Thư viện khối.** Cho trang bán nước hoa: Hero 3D, Dải chữ chạy, Bộ sưu tập, Gợi ý theo tâm trạng, Câu chuyện & các bước, Dịch vụ. Dùng chung: Đoạn văn, Banner kêu gọi, Câu hỏi thường gặp. Cho trang giới thiệu sản phẩm (dẫn link ra ngoài): Hero có ảnh, Ảnh + chữ, Tính năng, Số liệu nổi bật, Thông số kỹ thuật, Sản phẩm / phiên bản, Thư viện ảnh. Mỗi khối có nội dung vi/en riêng, cài đặt nền/căn chữ và anchor (`#collection`).

**Animation của hero.** Khối hero có một khối *Animation của hero* gộp ba lựa chọn, kèm một khung xem trước cả hero thu nhỏ (rê chuột vào lựa chọn để xem thử, cảnh 3D thật, ảnh thật của khối):
- *Hình bên phải* (chỉ "Hero có ảnh"): Ảnh phẳng, Điện thoại 3D, Laptop 3D, Ảnh nổi 3D, Vòng quỹ đạo, Khối cầu biến dạng, Sóng hạt. Với điện thoại / laptop, *Ảnh chính* hiển thị trên màn hình thiết bị.
- *Chuyển động hình* (chỉ "Hero có ảnh"): Mặc định, Lơ lửng, Nghiêng theo chuột, Xoay vòng, Đung đưa, Xoay theo cuộn trang, Phóng dần vào, Đứng yên. Dùng chung cho ảnh phẳng và cảnh 3D.
- *Hiệu ứng chữ*: Hiện dần, Chữ hiện từng từ, Màn che mở ra, Không hiệu ứng.

Chọn ở đâu: trang tự do → sửa khối hero; template → sửa khối hero của template (mọi trang theo đó); trang dùng template → ngay trong khối hero ở màn *Hình & chữ*, chọn "Theo template" hoặc "Chọn riêng cho trang này" (lưu ở `templateContent[khối].style`, có trong file xuất/nhập). Cảnh 3D lấy màu nhấn của thương hiệu, dừng vẽ khi ra khỏi màn hình, đứng yên khi bật "giảm chuyển động". Khối lưu theo kiểu cũ (hiệu ứng zoom/float/tilt/parallax) được tự chuyển sang chuyển động tương ứng.

Mã nguồn: danh sách ở `src/site/sections/hero-visuals.ts`, `hero-motions.ts`, `hero-animations.ts`; khối chọn trong admin `src/app/admin/appearance/HeroStyleEditor.tsx`; cảnh 3D `src/components/three/HeroScene.tsx` (thêm cảnh: một dòng trong danh sách + một component trong `SCENES`); CSS ở mục "Hiệu ứng hero" và "Chuyển động hình hero" trong `globals.css`.

**Đổi thương hiệu.** Trong Giao diện → Thương hiệu → "Đổi thương hiệu":
- *Tải file JSON*: xuất thương hiệu chung, tất cả landing page (kèm thương hiệu riêng), template, ảnh đang dùng (nhúng base64) và sản phẩm. File v1/v2 cũ vẫn nhập được.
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
- Trang chủ: hero có ảnh sản phẩm lơ lửng, dải chữ chạy, hiệu ứng hiện dần khi cuộn.
- Bộ sưu tập lấy từ database, giá "từ …" theo dung tích rẻ nhất.
- Scent Finder: chọn tâm trạng → gợi ý mùi hương.
- Trang sản phẩm: ảnh sản phẩm lớn, chọn dung tích, **khắc tên xem trước ngay trên ảnh**, gói quà, tháp hương, thông tin chi tiết, sản phẩm liên quan, dữ liệu có cấu trúc (JSON-LD) cho SEO.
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
  schema.prisma          Bảng: Store, Product, Variant, Order, OrderItem, Subscriber, LandingPage, LandingSection, LandingTemplate, TemplateSlot, MediaAsset
  seed.ts                4 sản phẩm mẫu × 3 dung tích + thương hiệu mẫu (lần đầu)
src/
  app/
    s/[store]/[locale]/  Trang khách của một cửa hàng (vi/en): trang chủ, sản phẩm, giỏ hàng, thanh toán
    landing/[store]/[locale]/[slug]/  Landing page phụ, URL thật /[<shop>/]vi/p/<slug> (middleware rewrite), layout riêng theo thương hiệu của trang
    media/[id]/          Phục vụ ảnh tải lên
    admin/               Trang quản trị + server actions (stores/: cửa hàng; appearance/: thương hiệu, landing pages)
    api/                 orders, newsletter, payments/vnpay/{return,ipn}, cron/expire-orders
  components/
    three/               Cảnh 3D của khối "Hero có ảnh" (điện thoại, laptop…, in ảnh tải lên)
    ProductPhoto.tsx     Ảnh sản phẩm (ảnh tải lên) hoặc khung "Chưa có ảnh"
    pop/                 Giao diện snack: gói vẽ SVG, header/footer pop, các khối snack, trang sản phẩm snack
    …                    Header, footer, giỏ hàng, form thanh toán, hiệu ứng
  lib/
    i18n/                Từ điển vi/en
    cart-store.ts        Giỏ hàng (Zustand), mỗi cửa hàng một giỏ, combo
    admin-store.ts       Cửa hàng admin đang quản lý (cookie)
    orders.ts            Tạo đơn, trừ/hoàn tồn kho
    vnpay.ts             Tạo URL và xác minh chữ ký VNPay
    admin-auth.ts        Phiên đăng nhập admin
  site/
    brand-schema.ts      Cấu trúc thương hiệu, danh sách font, sinh CSS màu
    sections/            Thư viện khối: library.ts (ô nhập, nội dung mẫu), render.tsx (giao diện)
    presets/             Bộ mẫu thương hiệu (Maison – nước hoa, Giòn – snack)
    site.ts              Đọc/ghi thương hiệu và khối của từng cửa hàng
    store.ts, store-path.ts  Cửa hàng: đọc từ database, đường dẫn (/vi hoặc /<slug>/vi), slug dành riêng
  brand/theme.css        Biến màu/font mặc định cho Tailwind (admin dùng màu này)
  middleware.ts          Nhận cửa hàng + ngôn ngữ từ đường dẫn, chặn /admin khi chưa đăng nhập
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

- Ảnh và video sản phẩm thật cho trang chủ.
- Gửi email xác nhận đơn (Resend, Nodemailer).
- Đặt lịch hẹn tại boutique, mã giảm giá, MoMo.
- Thêm trang quản lý sản phẩm đầy đủ (tạo mới, sửa mô tả, upload ảnh).
