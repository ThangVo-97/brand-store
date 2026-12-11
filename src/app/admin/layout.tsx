import "../globals.css";
import { getBrand } from "@/site/site";
import { MAIN_STORE_ID } from "@/site/store-path";

// Trang admin luôn đọc dữ liệu mới, không render sẵn lúc build
export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const brand = await getBrand(MAIN_STORE_ID);
  return { title: `Admin · ${brand.name}`, robots: { index: false, follow: false } };
}

/** Admin giữ màu mặc định trong theme.css, để chỉnh màu thương hiệu sai cũng không làm admin khó đọc */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className="min-h-screen bg-ink font-sans text-ivory">{children}</body>
    </html>
  );
}
