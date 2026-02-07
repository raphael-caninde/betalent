/*
  Warnings:

  - Added the required column `name` to the `data_sources` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "ai"."data_sources" ADD COLUMN     "name" TEXT NOT NULL;
