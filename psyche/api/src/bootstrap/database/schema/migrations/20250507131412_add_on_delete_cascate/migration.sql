-- DropForeignKey
ALTER TABLE "identity"."organization_user_groups" DROP CONSTRAINT "organization_user_groups_organization_user_id_fkey";

-- DropForeignKey
ALTER TABLE "identity"."organization_user_permissions" DROP CONSTRAINT "organization_user_permissions_organization_user_id_fkey";

-- AddForeignKey
ALTER TABLE "identity"."organization_user_permissions" ADD CONSTRAINT "organization_user_permissions_organization_user_id_fkey" FOREIGN KEY ("organization_user_id") REFERENCES "identity"."organization_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "identity"."organization_user_groups" ADD CONSTRAINT "organization_user_groups_organization_user_id_fkey" FOREIGN KEY ("organization_user_id") REFERENCES "identity"."organization_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
