import { z } from "zod";

/**
 * Mô tả các ô nhập của một khối. Trang admin dựng form từ đây,
 * và schema Zod để kiểm tra dữ liệu cũng sinh ra từ đây, nên hai bên luôn khớp nhau.
 */
export type Field =
  | { kind: "text"; key: string; label: string; max: number; multiline?: boolean; optional?: boolean; hint?: string }
  /** Link: #anchor, /duong-dan hoặc https://… */
  | { kind: "href"; key: string; label: string; optional?: boolean }
  /** Danh sách chữ, mỗi dòng một mục */
  | { kind: "lines"; key: string; label: string; max: number; hint?: string }
  /** Danh sách lặp lại, mỗi mục gồm vài ô */
  | { kind: "list"; key: string; label: string; itemLabel: string; min: number; max: number; fields: Field[] }
  /** Nhóm ô cố định */
  | { kind: "group"; key: string; label: string; fields: Field[] }
  /** Chọn một giá trị. `picker` = hiển thị dạng thẻ có xem trước thay cho ô chọn thường */
  | { kind: "select"; key: string; label: string; options: { value: string; label: string; description?: string }[]; picker?: "heroAnimation" }
  /** Ảnh tải lên (lưu id của MediaAsset). Bản tiếng Anh để trống → dùng ảnh bên tiếng Việt */
  | { kind: "image"; key: string; label: string; optional?: boolean; hint?: string };

const HREF = /^(#[A-Za-z0-9_-]+|\/[^\s]*|https?:\/\/[^\s]+)$/;

export function fieldSchema(f: Field): z.ZodType {
  switch (f.kind) {
    case "text": {
      const s = z.string().trim().max(f.max, `Tối đa ${f.max} ký tự`);
      return f.optional ? s : s.min(1, "Không được để trống");
    }
    case "href": {
      const s = z.string().trim().max(300).refine((v) => v === "" || HREF.test(v), "Link phải bắt đầu bằng #, / hoặc https://");
      return f.optional ? s : s.refine((v) => v !== "", "Không được để trống");
    }
    case "lines":
      return z.array(z.string().trim().min(1).max(120)).max(f.max, `Tối đa ${f.max} dòng`);
    case "list":
      return z.array(objectSchema(f.fields)).min(f.min, `Cần ít nhất ${f.min} mục`).max(f.max, `Tối đa ${f.max} mục`);
    case "group":
      return objectSchema(f.fields);
    case "select":
      // Khối lưu trước khi có ô này → dùng lựa chọn đầu tiên (thêm ô cài đặt mới không làm hỏng khối cũ)
      return z.enum(f.options.map((o) => o.value) as [string, ...string[]]).default(f.options[0].value);
    case "image":
      // Ô ảnh luôn được để trống ở bản tiếng Anh (dùng ảnh tiếng Việt), nên "bắt buộc" chỉ kiểm ở giao diện
      return z.string().trim().refine((v) => v === "" || /^[a-z0-9]{20,40}$/.test(v), "Ảnh không hợp lệ");
  }
}

export function objectSchema(fields: Field[]) {
  return z.object(Object.fromEntries(fields.map((f) => [f.key, fieldSchema(f)])));
}

/** Giá trị rỗng cho một ô – dùng khi thêm mục mới vào danh sách */
export function emptyValue(f: Field): unknown {
  switch (f.kind) {
    case "text":
    case "href":
    case "image":
      return "";
    case "lines":
      return [];
    case "list":
      return [];
    case "group":
      return emptyObject(f.fields);
    case "select":
      return f.options[0]?.value ?? "";
  }
}

export function emptyObject(fields: Field[]) {
  return Object.fromEntries(fields.map((f) => [f.key, emptyValue(f)]));
}

/** Bản tiếng Anh: ô ảnh để trống → lấy ảnh bên tiếng Việt (để không phải tải mỗi ảnh hai lần) */
export function withImageFallback(fields: Field[], target: Record<string, unknown>, source: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...target };
  for (const f of fields) {
    if (f.kind === "image" && !out[f.key]) out[f.key] = source?.[f.key] ?? "";
    if (f.kind === "group") out[f.key] = withImageFallback(f.fields, (out[f.key] as Record<string, unknown>) ?? {}, (source?.[f.key] as Record<string, unknown>) ?? {});
    if (f.kind === "list") {
      const src = (source?.[f.key] as Record<string, unknown>[]) ?? [];
      out[f.key] = ((out[f.key] as Record<string, unknown>[]) ?? []).map((item, i) => withImageFallback(f.fields, item, src[i] ?? {}));
    }
  }
  return out;
}
