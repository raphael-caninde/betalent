/*
  Warnings:

  - You are about to drop the column `name` on the `crops` table. All the data in the column will be lost.
  - You are about to drop the `polygon_coordinates` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `key` to the `crops` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "farm"."polygon_coordinates" DROP CONSTRAINT "polygon_coordinates_polygon_id_fkey";

-- AlterTable
ALTER TABLE "farm"."crops" DROP COLUMN "name",
ADD COLUMN     "key" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "farm"."seasons" ALTER COLUMN "end_at" SET DEFAULT (now() + interval '1 year');

-- AlterTable
ALTER TABLE "identity"."users" ADD COLUMN     "phone" TEXT;

-- DropTable
DROP TABLE "farm"."polygon_coordinates";

-- CreateTable
CREATE TABLE "farm"."coordinates" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),
    "x" DOUBLE PRECISION NOT NULL,
    "y" DOUBLE PRECISION NOT NULL,
    "polygon_id" UUID NOT NULL,

    CONSTRAINT "coordinates_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "coordinates_polygon_id_idx" ON "farm"."coordinates"("polygon_id");

-- AddForeignKey
ALTER TABLE "farm"."coordinates" ADD CONSTRAINT "coordinates_polygon_id_fkey" FOREIGN KEY ("polygon_id") REFERENCES "farm"."polygons"("id") ON DELETE CASCADE ON UPDATE CASCADE;
