/*
  Warnings:

  - A unique constraint covering the columns `[service_order_id,cycle_index,type]` on the table `service_order_revalidates` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "service_order_revalidates" ADD COLUMN     "cycle_index" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "pair_completed_at" TIMESTAMP(3),
ADD COLUMN     "type" TEXT NOT NULL DEFAULT 'EMITENTE';

-- CreateIndex
CREATE UNIQUE INDEX "service_order_revalidates_service_order_id_cycle_index_type_key" ON "service_order_revalidates"("service_order_id", "cycle_index", "type");
