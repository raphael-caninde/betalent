/*
  Warnings:

  - You are about to drop the column `company_id` on the `service_orders` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "service_orders" DROP CONSTRAINT "service_orders_company_id_fkey";

-- AlterTable
ALTER TABLE "service_orders" DROP COLUMN "company_id";

-- CreateTable
CREATE TABLE "service_order_companies" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "service_order_id" UUID NOT NULL,
    "company_id" UUID NOT NULL,

    CONSTRAINT "service_order_companies_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "service_order_companies" ADD CONSTRAINT "service_order_companies_service_order_id_fkey" FOREIGN KEY ("service_order_id") REFERENCES "service_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "service_order_companies" ADD CONSTRAINT "service_order_companies_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
