-- CreateTable
CREATE TABLE "SocialPost" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "format" TEXT NOT NULL DEFAULT '4:5',
    "templateType" TEXT NOT NULL DEFAULT 'title-olive',
    "status" TEXT NOT NULL DEFAULT 'draft',
    "scheduledDate" TEXT DEFAULT '',
    "caption" TEXT,
    "hashtags" TEXT,
    "slides" JSONB NOT NULL,
    "thumbnailUrl" TEXT DEFAULT '',
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SocialPost_pkey" PRIMARY KEY ("id")
);
