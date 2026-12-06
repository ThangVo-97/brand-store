import { redirect } from "next/navigation";

/** Đường dẫn cũ (trước khi có nhiều landing page) */
export default function OldSectionsRoute() {
  redirect("/admin/appearance/pages");
}
