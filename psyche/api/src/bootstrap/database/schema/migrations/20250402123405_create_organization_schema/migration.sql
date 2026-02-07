-- AlterTable
ALTER TABLE "ai"."chats" ADD COLUMN     "organization_id" UUID;

-- CreateTable
CREATE TABLE "identity"."organizations" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),
    "name" TEXT NOT NULL,

    CONSTRAINT "organizations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "identity"."organization_plans" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),
    "organization_id" UUID NOT NULL,
    "plan_id" UUID NOT NULL,

    CONSTRAINT "organization_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "identity"."organization_users" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),
    "organization_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,

    CONSTRAINT "organization_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "identity"."organization_user_permissions" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),
    "organization_user_id" UUID NOT NULL,
    "permission_id" UUID NOT NULL,

    CONSTRAINT "organization_user_permissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "identity"."organization_user_groups" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),
    "organization_user_id" UUID NOT NULL,
    "group_id" UUID NOT NULL,

    CONSTRAINT "organization_user_groups_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "organization_plans_organization_id_idx" ON "identity"."organization_plans"("organization_id");

-- CreateIndex
CREATE INDEX "organization_plans_plan_id_idx" ON "identity"."organization_plans"("plan_id");

-- CreateIndex
CREATE INDEX "organization_users_organization_id_idx" ON "identity"."organization_users"("organization_id");

-- CreateIndex
CREATE INDEX "organization_users_user_id_idx" ON "identity"."organization_users"("user_id");

-- CreateIndex
CREATE INDEX "organization_user_permissions_organization_user_id_idx" ON "identity"."organization_user_permissions"("organization_user_id");

-- CreateIndex
CREATE INDEX "organization_user_permissions_permission_id_idx" ON "identity"."organization_user_permissions"("permission_id");

-- CreateIndex
CREATE INDEX "organization_user_groups_organization_user_id_idx" ON "identity"."organization_user_groups"("organization_user_id");

-- CreateIndex
CREATE INDEX "organization_user_groups_group_id_idx" ON "identity"."organization_user_groups"("group_id");

-- AddForeignKey
ALTER TABLE "ai"."chats" ADD CONSTRAINT "chats_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "identity"."organizations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "identity"."organization_plans" ADD CONSTRAINT "organization_plans_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "identity"."organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "identity"."organization_plans" ADD CONSTRAINT "organization_plans_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "identity"."plans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "identity"."organization_users" ADD CONSTRAINT "organization_users_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "identity"."organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "identity"."organization_users" ADD CONSTRAINT "organization_users_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "identity"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "identity"."organization_user_permissions" ADD CONSTRAINT "organization_user_permissions_organization_user_id_fkey" FOREIGN KEY ("organization_user_id") REFERENCES "identity"."organization_users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "identity"."organization_user_permissions" ADD CONSTRAINT "organization_user_permissions_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "identity"."permissions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "identity"."organization_user_groups" ADD CONSTRAINT "organization_user_groups_organization_user_id_fkey" FOREIGN KEY ("organization_user_id") REFERENCES "identity"."organization_users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "identity"."organization_user_groups" ADD CONSTRAINT "organization_user_groups_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "identity"."groups"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
