-- AlterTable
ALTER TABLE "users" ADD COLUMN     "last_location_at" TIMESTAMP(3),
ADD COLUMN     "latitude" DOUBLE PRECISION,
ADD COLUMN     "longitude" DOUBLE PRECISION;
