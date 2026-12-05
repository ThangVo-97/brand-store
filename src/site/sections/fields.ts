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
  | { kind: "select"; key: string; label: string; options: { value: string; label: string }[] };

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
      return z.enum(f.options.map((o) => o.value) as [string, ...string[]]);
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
