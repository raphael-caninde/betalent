/*
  Warnings:

  - A unique constraint covering the columns `[email]` on the table `external_auths` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `email` to the `external_auths` table without a default value. This is not possible if the table is not empty.
  - Added the required column `raw_data` to the `external_auths` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "external_auths" DROP CONSTRAINT "external_auths_user_id_fkey";

-- DropIndex
DROP INDEX "external_auths_user_id_provider_key";

-- AlterTable
ALTER TABLE "external_auths" ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "email" TEXT NOT NULL,
ADD COLUMN     "raw_data" JSON NOT NULL,
ADD COLUMN     "updated_at" TIMESTAMP(3),
ALTER COLUMN "user_id" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "external_auths_email_key" ON "external_auths"("email");

-- AddForeignKey
ALTER TABLE "external_auths" ADD CONSTRAINT "external_auths_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
