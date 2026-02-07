/*
  Warnings:

  - Added the required column `state` to the `events` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "events" ADD COLUMN     "state" TEXT NOT NULL;
