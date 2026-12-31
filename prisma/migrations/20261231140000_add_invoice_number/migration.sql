-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "invoiceNo" INTEGER,
ADD COLUMN     "invoicedAt" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "Order_invoiceNo_key" ON "Order"("invoiceNo");

-- This order already has the handwritten bill 47.
UPDATE "Order" SET "invoiceNo" = 47, "invoicedAt" = '2026-12-31 06:30:00' WHERE upper(right("id", 8)) = 'XOXLJSPC';
