-- Nhiều cửa hàng: SiteSettings → Store, dữ liệu cũ thuộc cửa hàng chính (id "default")

CREATE TYPE "Catalog" AS ENUM ('PERFUME', 'SNACK');

-- Bảng cửa hàng mới
CREATE TABLE "Store" (
    "id" TEXT NOT NULL,
    "slug" TEXT,
    "name" TEXT NOT NULL DEFAULT '',
    "catalog" "Catalog" NOT NULL DEFAULT 'PERFUME',
    "brand" JSONB,
    "seeded" BOOLEAN NOT NULL DEFAULT false,
    "bundleQty" INTEGER NOT NULL DEFAULT 3,
    "bundleDiscount" INTEGER NOT NULL DEFAULT 0,
    "homePageId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Store_pkey" PRIMARY KEY ("id")
);

-- Chép cài đặt cũ (nếu có) thành cửa hàng chính; chưa có thì tạo cửa hàng chính chưa cài đặt
INSERT INTO "Store" ("id", "name", "brand", "seeded", "homePageId", "updatedAt")
SELECT "id", COALESCE("brand"->>'name', 'Cửa hàng chính'), "brand", true, "homePageId", "updatedAt" FROM "SiteSettings" WHERE "id" = 'default';
INSERT INTO "Store" ("id", "name", "updatedAt") VALUES ('default', 'Cửa hàng chính', CURRENT_TIMESTAMP) ON CONFLICT ("id") DO NOTHING;

DROP TABLE "SiteSettings";

CREATE UNIQUE INDEX "Store_slug_key" ON "Store"("slug");
CREATE UNIQUE INDEX "Store_homePageId_key" ON "Store"("homePageId");

-- Gắn dữ liệu cũ vào cửa hàng chính
ALTER TABLE "LandingPage" ADD COLUMN "storeId" TEXT NOT NULL DEFAULT 'default';
ALTER TABLE "LandingPage" ALTER COLUMN "storeId" DROP DEFAULT;
ALTER TABLE "Product" ADD COLUMN "storeId" TEXT NOT NULL DEFAULT 'default', ADD COLUMN "imageId" TEXT;
ALTER TABLE "Product" ALTER COLUMN "storeId" DROP DEFAULT;
ALTER TABLE "Order" ADD COLUMN "storeId" TEXT NOT NULL DEFAULT 'default', ADD COLUMN "discount" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Order" ALTER COLUMN "storeId" DROP DEFAULT;
ALTER TABLE "Subscriber" ADD COLUMN "storeId" TEXT NOT NULL DEFAULT 'default';
ALTER TABLE "Subscriber" ALTER COLUMN "storeId" DROP DEFAULT;
ALTER TABLE "OrderItem" ADD COLUMN "pack" TEXT;

-- Slug / email chỉ cần không trùng trong cùng một cửa hàng
DROP INDEX "LandingPage_slug_key";
DROP INDEX "Product_slug_key";
DROP INDEX "Subscriber_email_key";
DROP INDEX "Order_status_createdAt_idx";
CREATE UNIQUE INDEX "LandingPage_storeId_slug_key" ON "LandingPage"("storeId", "slug");
CREATE UNIQUE INDEX "Product_storeId_slug_key" ON "Product"("storeId", "slug");
CREATE UNIQUE INDEX "Subscriber_storeId_email_key" ON "Subscriber"("storeId", "email");
CREATE INDEX "Order_storeId_status_createdAt_idx" ON "Order"("storeId", "status", "createdAt");

ALTER TABLE "Product" ADD CONSTRAINT "Product_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Order" ADD CONSTRAINT "Order_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Subscriber" ADD CONSTRAINT "Subscriber_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Store" ADD CONSTRAINT "Store_homePageId_fkey" FOREIGN KEY ("homePageId") REFERENCES "LandingPage"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "LandingPage" ADD CONSTRAINT "LandingPage_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE CASCADE ON UPDATE CASCADE;
