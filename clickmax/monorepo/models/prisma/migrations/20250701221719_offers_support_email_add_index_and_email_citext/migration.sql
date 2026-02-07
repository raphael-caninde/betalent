/*
  Warnings:

  - A unique constraint covering the columns `[owner_id,email]` on the table `Leads` will be added. If there are existing duplicate values, this will fail.
  - Changed the type of `email` on the `OffersSupportEmail` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- DropIndex
DROP INDEX "products"."OffersSupportEmail_owner_id_idx";

-- AlterTable
ALTER TABLE "products"."OffersSupportEmail" ALTER COLUMN "email" TYPE CITEXT;

-- Drop the old index if it exists
DROP INDEX IF EXISTS "products"."OffersSupportEmail_owner_id_email_idx";
-- Recreate the index (update)
CREATE INDEX "OffersSupportEmail_owner_id_email_idx" ON "products"."OffersSupportEmail"("owner_id", "email");

-- Drop the old unique constraint if it exists
DROP INDEX IF EXISTS "products"."OffersSupportEmail_email_owner_id_key";
-- Recreate the unique constraint (update)
CREATE UNIQUE INDEX "OffersSupportEmail_email_owner_id_key" ON "products"."OffersSupportEmail"("email", "owner_id");
