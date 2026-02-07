/*
  Warnings:

  - You are about to drop the column `order` on the `service_order_question_answers` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "questions" ADD COLUMN     "order" SERIAL NOT NULL;

-- AlterTable
ALTER TABLE "service_order_question_answers" DROP COLUMN "order";
