/*
  Warnings:

  - You are about to drop the column `critical` on the `service_orders` table. All the data in the column will be lost.
  - You are about to drop the column `emergency` on the `service_orders` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "service_orders" DROP COLUMN "critical",
DROP COLUMN "emergency",
ADD COLUMN     "activity_classification" TEXT NOT NULL DEFAULT 'ATIVIDADE EMERGENCIAL',
ADD COLUMN     "risks_involved" TEXT[];
