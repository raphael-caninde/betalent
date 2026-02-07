/*
  Warnings:

  - Added the required column `section` to the `service_order_attachments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `type` to the `service_order_attachments` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "service_order_attachments" ADD COLUMN     "section" TEXT NOT NULL,
ADD COLUMN     "type" TEXT NOT NULL;
