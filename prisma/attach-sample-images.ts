/**
 * Gắn ảnh mẫu (public/assets/products/<slug>.jpg) cho sản phẩm đang có trong database mà chưa có ảnh.
 * Chạy: npx tsx prisma/attach-sample-images.ts   (không đụng sản phẩm đã có ảnh)
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { attachSampleImages } from "../src/lib/sample-images";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
attachSampleImages(prisma)
  .then((n) => console.log(`Đã gắn ảnh mẫu cho ${n} sản phẩm.`))
  .finally(() => prisma.$disconnect());
