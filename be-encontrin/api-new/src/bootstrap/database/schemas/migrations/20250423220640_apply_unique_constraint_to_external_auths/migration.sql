/*
  Warnings:

  - A unique constraint covering the columns `[user_id,provider]` on the table `external_auths` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "external_auths_user_id_provider_key" ON "external_auths"("user_id", "provider");
