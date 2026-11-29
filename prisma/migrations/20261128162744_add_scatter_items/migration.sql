-- AlterTable
ALTER TABLE "WebsiteSettings" ADD COLUMN     "scatterHeadline" TEXT DEFAULT 'The Scattered Archive',
ADD COLUMN     "scatterSubtitle" TEXT;

-- CreateTable
CREATE TABLE "ScatterItem" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "caption" TEXT,
    "category" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ScatterItem_pkey" PRIMARY KEY ("id")
);
