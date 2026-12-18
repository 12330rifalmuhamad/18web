-- AlterTable
ALTER TABLE "Inquiry" ADD COLUMN     "estimatedValue" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "followUpDate" TEXT,
ADD COLUMN     "notes" TEXT;

-- AlterTable
ALTER TABLE "WebsiteSettings" ADD COLUMN     "bankAccountHolder" TEXT DEFAULT 'Delapan Belas Studio',
ADD COLUMN     "bankAccountNumber" TEXT DEFAULT '',
ADD COLUMN     "bankName" TEXT DEFAULT 'BCA',
ADD COLUMN     "invoiceTerms" TEXT;

-- CreateTable
CREATE TABLE "Invoice" (
    "id" TEXT NOT NULL,
    "invoiceNumber" TEXT NOT NULL,
    "inquiryId" TEXT,
    "clientName" TEXT NOT NULL,
    "clientEmail" TEXT NOT NULL,
    "clientWhatsapp" TEXT NOT NULL,
    "clientAddress" TEXT,
    "serviceName" TEXT NOT NULL,
    "eventDate" TEXT,
    "issueDate" TEXT NOT NULL,
    "dueDate" TEXT NOT NULL,
    "items" JSONB NOT NULL,
    "subtotal" INTEGER NOT NULL,
    "discount" INTEGER NOT NULL DEFAULT 0,
    "taxPercent" INTEGER NOT NULL DEFAULT 0,
    "total" INTEGER NOT NULL,
    "paidAmount" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "paymentMethod" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Invoice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Invoice_invoiceNumber_key" ON "Invoice"("invoiceNumber");
