-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "deliveryCheckSentAt" TIMESTAMP(3),
ADD COLUMN     "notReceivedAt" TIMESTAMP(3);
