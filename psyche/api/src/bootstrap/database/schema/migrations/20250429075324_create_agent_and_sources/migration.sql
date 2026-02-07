/*
  Warnings:

  - You are about to drop the column `phone` on the `users` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[message_letta_id]` on the table `messages` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "ai"."messages" ADD COLUMN     "message_letta_id" TEXT;

-- AlterTable
ALTER TABLE "identity"."users" DROP COLUMN "phone";

-- CreateTable
CREATE TABLE "ai"."agents" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "name" TEXT NOT NULL,
    "agent_letta_id" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),
    "organizationsId" UUID,

    CONSTRAINT "agents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai"."data_sources" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "description" TEXT NOT NULL,
    "letta_data_source_id" TEXT NOT NULL,
    "visibility" TEXT NOT NULL,
    "organization_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "data_sources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai"."memory_blocks" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "label" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "letta_memory_block_id" TEXT NOT NULL,
    "agent_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "memory_blocks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai"."data_sources_permission" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "user_id" UUID NOT NULL,
    "data_sources_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "data_sources_permission_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "agents_agent_letta_id_key" ON "ai"."agents"("agent_letta_id");

-- CreateIndex
CREATE UNIQUE INDEX "data_sources_permission_user_id_data_sources_id_key" ON "ai"."data_sources_permission"("user_id", "data_sources_id");

-- CreateIndex
CREATE UNIQUE INDEX "messages_message_letta_id_key" ON "ai"."messages"("message_letta_id");

-- AddForeignKey
ALTER TABLE "ai"."agents" ADD CONSTRAINT "agents_organizationsId_fkey" FOREIGN KEY ("organizationsId") REFERENCES "identity"."organizations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai"."data_sources" ADD CONSTRAINT "data_sources_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "identity"."organizations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai"."memory_blocks" ADD CONSTRAINT "memory_blocks_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "ai"."agents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai"."data_sources_permission" ADD CONSTRAINT "data_sources_permission_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "identity"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai"."data_sources_permission" ADD CONSTRAINT "data_sources_permission_data_sources_id_fkey" FOREIGN KEY ("data_sources_id") REFERENCES "ai"."data_sources"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
