/*
  Warnings:

  - You are about to drop the column `modified_by` on the `service_order_steps` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "service_order_steps" DROP CONSTRAINT "service_order_steps_modified_by_fkey";

-- AlterTable
ALTER TABLE "service_order_steps" DROP COLUMN "modified_by",
ADD COLUMN     "approved_by" UUID;

-- CreateTable
CREATE TABLE "service_order_step_rejection_histories" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "service_order_step_id" UUID NOT NULL,
    "rejected_by" UUID NOT NULL,
    "reason" TEXT NOT NULL,

    CONSTRAINT "service_order_step_rejection_histories_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "service_order_step_rejection_histories" ADD CONSTRAINT "service_order_step_rejection_histories_service_order_step__fkey" FOREIGN KEY ("service_order_step_id") REFERENCES "service_order_steps"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "service_order_step_rejection_histories" ADD CONSTRAINT "service_order_step_rejection_histories_rejected_by_fkey" FOREIGN KEY ("rejected_by") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "service_order_steps" ADD CONSTRAINT "service_order_steps_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;
