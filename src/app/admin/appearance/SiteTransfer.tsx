"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { FormResult } from "./actions";
import { Notice } from "./ui";

export function ImportForm() {
  const router = useRouter();
  const [result, setResult] = useState<FormResult>();
  const [pending, start] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!confirm("Nhập file sẽ THAY TOÀN BỘ thương hiệu và landing page hiện tại. Nên xuất file bản hiện tại trước. Tiếp tục?")) return;
        const form = e.currentTarget;
        const fd = new FormData(form);
        start(async () => {
          const res = await fetch("/admin/appearance/import", { method: "POST", body: fd }).catch(() => null);
          const r = (res ? await res.json().catch(() => ({ message: "Lỗi máy chủ khi nhập file." })) : { message: "Không kết nối được máy chủ." }) as FormResult & { summary?: string };
          if (r.ok && r.brandName) {
            form.reset();
            setResult(undefined);
            // v mới → form thương hiệu phía trên nạp lại giá trị vừa nhập
            const qs = new URLSearchParams({ switched: r.brandName, v: String(Date.now()), ...(r.summary ? { summary: r.summary } : {}), ...(r.productSummary ? { products: r.productSummary } : {}) });
            router.push(`/admin/appearance?${qs}`);
          } else setResult(r);
        });
      }}
      className="flex flex-col gap-3"
    >
      <input type="file" name="file" accept="application/json,.json" required className="text-sm text-sand file:mr-4 file:border file:border-ivory/25 file:bg-transparent file:px-4 file:py-2 file:text-sand" />
      <label className="flex items-start gap-2.5 text-sm text-sand">
        <input type="checkbox" name="includeProducts" defaultChecked className="mt-1 h-4 w-4 shrink-0 accent-[#C8873A]" />
        <span>
          Nhập cả sản phẩm
          <span className="block text-xs text-ash">Khớp theo slug. Tồn kho hiện có được giữ nguyên, sản phẩm không có trong file sẽ bị ẩn (không xoá).</span>
        </span>
      </label>
      <button disabled={pending} className="btn-ghost min-h-10 w-fit px-4 text-xs">{pending ? "Đang nhập…" : "Nhập & áp dụng"}</button>
      <Notice result={result} />
    </form>
  );
}
