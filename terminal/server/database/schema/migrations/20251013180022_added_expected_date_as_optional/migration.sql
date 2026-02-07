-- AlterTable
ALTER TABLE "service_orders" ALTER COLUMN "expected_start_date" DROP NOT NULL,
ALTER COLUMN "expected_end_date" DROP NOT NULL,
ALTER COLUMN "activity_classification" SET DEFAULT 'ATIVIDADE CRÍTICA PLANEJADA';
