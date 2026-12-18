-- CreateTable
CREATE TABLE "StudioJob" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "clientName" TEXT NOT NULL,
    "clientWhatsapp" TEXT DEFAULT '',
    "inquiryId" TEXT,
    "invoiceId" TEXT,
    "category" TEXT NOT NULL DEFAULT 'Shooting',
    "eventDate" TEXT NOT NULL,
    "startTime" TEXT DEFAULT '09:00',
    "endTime" TEXT DEFAULT '17:00',
    "deadline" TEXT DEFAULT '',
    "location" TEXT DEFAULT '',
    "stage" TEXT NOT NULL DEFAULT 'todo',
    "priority" TEXT NOT NULL DEFAULT 'medium',
    "assignee" TEXT DEFAULT 'Tim Delapan Belas',
    "deliverableUrl" TEXT DEFAULT '',
    "notes" TEXT,
    "checklist" JSONB,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudioJob_pkey" PRIMARY KEY ("id")
);
