-- AlterTable
ALTER TABLE "equipments" ALTER COLUMN "code" DROP NOT NULL;

-- AlterTable
ALTER TABLE "service_orders" ADD COLUMN     "critical" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "emergency" BOOLEAN NOT NULL DEFAULT false;
