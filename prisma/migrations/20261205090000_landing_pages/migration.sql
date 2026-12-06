-- Nhiều landing page: mỗi khối thuộc một trang, SiteSettings.homePageId trỏ tới trang chủ.
-- Dữ liệu cũ: toàn bộ khối hiện có được chuyển vào trang "Trang chủ" (id 'home').

-- CreateEnum
CREATE TYPE "PageStatus" AS ENUM ('DRAFT', 'PUBLISHED');

-- CreateTable
CREATE TABLE "LandingPage" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" "PageStatus" NOT NULL DEFAULT 'DRAFT',
    "metaTitleVi" TEXT NOT NULL DEFAULT '',
    "metaTitleEn" TEXT NOT NULL DEFAULT '',
    "metaDescriptionVi" TEXT NOT NULL DEFAULT '',
    "metaDescriptionEn" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LandingPage_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "LandingPage_slug_key" ON "LandingPage"("slug");

-- Trang chủ cho dữ liệu sẵn có (chỉ khi site đã được cài đặt)
INSERT INTO "LandingPage" ("id", "slug", "title", "status", "updatedAt")
SELECT 'home', 'home', 'Trang chủ', 'PUBLISHED', CURRENT_TIMESTAMP
WHERE EXISTS (SELECT 1 FROM "SiteSettings") OR EXISTS (SELECT 1 FROM "LandingSection");

-- SiteSettings.homePageId
ALTER TABLE "SiteSettings" ADD COLUMN "homePageId" TEXT;
UPDATE "SiteSettings" SET "homePageId" = 'home' WHERE EXISTS (SELECT 1 FROM "LandingPage" WHERE "id" = 'home');
CREATE UNIQUE INDEX "SiteSettings_homePageId_key" ON "SiteSettings"("homePageId");
ALTER TABLE "SiteSettings" ADD CONSTRAINT "SiteSettings_homePageId_fkey" FOREIGN KEY ("homePageId") REFERENCES "LandingPage"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- LandingSection.pageId: khối cũ → trang chủ
ALTER TABLE "LandingSection" ADD COLUMN "pageId" TEXT;
UPDATE "LandingSection" SET "pageId" = 'home';
ALTER TABLE "LandingSection" ALTER COLUMN "pageId" SET NOT NULL;
DROP INDEX "LandingSection_sortOrder_idx";
CREATE INDEX "LandingSection_pageId_sortOrder_idx" ON "LandingSection"("pageId", "sortOrder");
ALTER TABLE "LandingSection" ADD CONSTRAINT "LandingSection_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "LandingPage"("id") ON DELETE CASCADE ON UPDATE CASCADE;
