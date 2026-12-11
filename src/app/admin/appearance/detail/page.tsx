import { requireAdmin } from "@/lib/admin-guard";
import { getAdminStore } from "@/lib/admin-store";
import { getDetailContent } from "@/site/detail";
import { DETAIL_DEFAULTS } from "@/site/detail-fields";
import { AdminShell } from "../../AdminShell";
import { AppearanceTabs } from "../ui";
import { DetailForm } from "./DetailForm";

/** Màn đầu trang chi tiết sản phẩm: các thuộc tính (nút vòng cung cạnh ảnh tròn) + hiệu ứng khi chuyển */
export default async function DetailPage() {
  await requireAdmin();
  const store = await getAdminStore();
  const content = await getDetailContent(store.id);
  const defaults = DETAIL_DEFAULTS[store.catalog];
  return (
    <AdminShell active="appearance">
      <h1 className="mb-6 font-display text-4xl">Giao diện <span className="font-sans text-base text-smoke">· {store.name}</span></h1>
      <AppearanceTabs active="detail" />
      <p className="mb-8 max-w-2xl text-sm text-smoke">
        Màn đầu của trang chi tiết mỗi sản phẩm: thông tin bên trái, ảnh tròn bên phải, các nút thuộc tính xếp vòng cung. Bấm nút nào thì chữ bên trái đổi theo và ảnh chạy hiệu ứng đã chọn. Dùng chung cho mọi sản phẩm của cửa hàng; chèn {"{name}"}, {"{notes}"}… để tự điền theo sản phẩm. Thuộc tính có {"{top}"}/{"{heart}"}/{"{base}"} sẽ tự ẩn với sản phẩm chưa nhập tầng hương đó.
      </p>
      <DetailForm initial={content} defaults={{ vi: { steps: defaults.vi }, en: { steps: defaults.en } }} />
    </AdminShell>
  );
}
