/*
  Warnings:

  - You are about to drop the column `signature_url` on the `service_order_question_answers` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "service_order_question_answers" DROP COLUMN "signature_url",
ADD COLUMN     "signature_id" UUID;

-- AddForeignKey
ALTER TABLE "service_order_question_answers" ADD CONSTRAINT "service_order_question_answers_signature_id_fkey" FOREIGN KEY ("signature_id") REFERENCES "service_order_signatures"("id") ON DELETE SET NULL ON UPDATE CASCADE;
