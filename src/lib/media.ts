import "server-only";
import { prisma } from "./prisma";

export const MEDIA_MAX_BYTES = 5 * 1024 * 1024;

/**
 * Nhận dạng ảnh theo vài byte đầu file (không tin đuôi file hay Content-Type trình duyệt gửi).
 * Không nhận SVG: SVG có thể chứa script.
 */
export function sniffImage(buf: Uint8Array): string | null {
  const at = (i: number, ...bytes: number[]) => bytes.every((b, j) => buf[i + j] === b);
  const ascii = (i: number, s: string) => [...s].every((c, j) => buf[i + j] === c.charCodeAt(0));
  if (at(0, 0x89, 0x50, 0x4e, 0x47)) return "image/png";
  if (at(0, 0xff, 0xd8, 0xff)) return "image/jpeg";
  if (ascii(0, "GIF8")) return "image/gif";
  if (ascii(0, "RIFF") && ascii(8, "WEBP")) return "image/webp";
  if (ascii(4, "ftypavif") || ascii(4, "ftypavis")) return "image/avif";
  return null;
}

export async function saveMedia(file: File) {
  if (file.size === 0) throw new MediaError("File rỗng.");
  if (file.size > MEDIA_MAX_BYTES) throw new MediaError(`Ảnh quá lớn (tối đa ${MEDIA_MAX_BYTES / 1024 / 1024} MB). Hãy nén hoặc giảm kích thước trước khi tải lên.`);
  const data = new Uint8Array(await file.arrayBuffer());
  const mimeType = sniffImage(data);
  if (!mimeType) throw new MediaError("Chỉ nhận ảnh PNG, JPG, WEBP, GIF hoặc AVIF.");
  return prisma.mediaAsset.create({
    data: { filename: file.name.slice(0, 200) || "image", mimeType, size: data.length, data },
    select: { id: true, filename: true, mimeType: true, size: true, createdAt: true },
  });
}

export class MediaError extends Error {}

export const mediaUrl = (id: string) => `/media/${id}`;
