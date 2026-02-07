-- DropForeignKey
ALTER TABLE "api"."Addresses" DROP CONSTRAINT "Addresses_user_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."Cloakers" DROP CONSTRAINT "Cloakers_ad_page_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."Cloakers" DROP CONSTRAINT "Cloakers_domain_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."Cloakers" DROP CONSTRAINT "Cloakers_neutral_page_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."Cloakers" DROP CONSTRAINT "Cloakers_project_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."Domains" DROP CONSTRAINT "Domains_owner_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."Domains" DROP CONSTRAINT "Domains_page_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."Domains" DROP CONSTRAINT "Domains_project_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."FunnelEdges" DROP CONSTRAINT "FunnelEdges_from_node_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."FunnelEdges" DROP CONSTRAINT "FunnelEdges_to_node_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."FunnelNodes" DROP CONSTRAINT "FunnelNodes_funnel_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."FunnelNodes" DROP CONSTRAINT "FunnelNodes_page_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."Funnels" DROP CONSTRAINT "Funnels_course_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."Funnels" DROP CONSTRAINT "Funnels_domain_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."Funnels" DROP CONSTRAINT "Funnels_original_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."Funnels" DROP CONSTRAINT "Funnels_project_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."Funnels" DROP CONSTRAINT "Funnels_start_node_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."Leads" DROP CONSTRAINT "Leads_owner_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."Leads" DROP CONSTRAINT "Leads_page_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."PageBuilds" DROP CONSTRAINT "PageBuilds_page_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."PagePacks" DROP CONSTRAINT "PagePacks_owner_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."PagePacks" DROP CONSTRAINT "PagePacks_project_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."Pages" DROP CONSTRAINT "Pages_domain_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."Pages" DROP CONSTRAINT "Pages_funnel_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."Pages" DROP CONSTRAINT "Pages_original_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."Pages" DROP CONSTRAINT "Pages_pack_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."Pages" DROP CONSTRAINT "Pages_project_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."Projects" DROP CONSTRAINT "Projects_owner_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."Sales" DROP CONSTRAINT "Sales_owner_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."Sales" DROP CONSTRAINT "Sales_page_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."UserInfos" DROP CONSTRAINT "UserInfos_owner_id_fkey";

-- DropForeignKey
ALTER TABLE "api"."UserSessions" DROP CONSTRAINT "UserSessions_user_id_fkey";

-- AlterTable
ALTER TABLE "api"."Addresses"
ALTER COLUMN "id" SET DEFAULT gen_random_uuid(),
ALTER COLUMN "id" SET DATA TYPE UUID USING "id"::UUID,
ALTER COLUMN "user_id" SET DATA TYPE UUID USING "user_id"::UUID;

-- AlterTable
ALTER TABLE "api"."Cloakers"
ALTER COLUMN "id" SET DEFAULT gen_random_uuid(),
ALTER COLUMN "id" SET DATA TYPE UUID USING "id"::UUID,
ALTER COLUMN "ad_page_id" SET DATA TYPE UUID USING "ad_page_id"::UUID,
ALTER COLUMN "domain_id" SET DATA TYPE UUID USING "domain_id"::UUID,
ALTER COLUMN "neutral_page_id" SET DATA TYPE UUID USING "neutral_page_id"::UUID,
ALTER COLUMN "project_id" SET DATA TYPE UUID USING "project_id"::UUID;

-- AlterTable
ALTER TABLE "api"."Courses"
ALTER COLUMN "id" SET DEFAULT gen_random_uuid(),
ALTER COLUMN "id" SET DATA TYPE UUID USING "id"::UUID;

-- AlterTable
ALTER TABLE "api"."Domains"
ALTER COLUMN "id" SET DEFAULT gen_random_uuid(),
ALTER COLUMN "id" SET DATA TYPE UUID USING "id"::UUID,
ALTER COLUMN "owner_id" SET DATA TYPE UUID USING "owner_id"::UUID,
ALTER COLUMN "page_id" SET DATA TYPE UUID USING "page_id"::UUID,
ALTER COLUMN "project_id" SET DATA TYPE UUID USING "project_id"::UUID;

-- AlterTable
ALTER TABLE "api"."FunnelEdges"
ALTER COLUMN "from_node_id" SET DATA TYPE UUID USING "from_node_id"::UUID,
ALTER COLUMN "to_node_id" SET DATA TYPE UUID USING "to_node_id"::UUID;

-- AlterTable
ALTER TABLE "api"."FunnelNodes"
ALTER COLUMN "id" SET DEFAULT gen_random_uuid(),
ALTER COLUMN "id" SET DATA TYPE UUID USING "id"::UUID,
ALTER COLUMN "page_id" SET DATA TYPE UUID USING "page_id"::UUID,
ALTER COLUMN "funnel_id" SET DATA TYPE UUID USING "funnel_id"::UUID;

-- AlterTable
ALTER TABLE "api"."Funnels"
ALTER COLUMN "id" SET DEFAULT gen_random_uuid(),
ALTER COLUMN "id" SET DATA TYPE UUID USING "id"::UUID,
ALTER COLUMN "project_id" SET DATA TYPE UUID USING "project_id"::UUID,
ALTER COLUMN "domain_id" SET DATA TYPE UUID USING "domain_id"::UUID,
ALTER COLUMN "original_id" SET DATA TYPE UUID USING "original_id"::UUID,
ALTER COLUMN "start_node_id" SET DATA TYPE UUID USING "start_node_id"::UUID,
ALTER COLUMN "course_id" SET DATA TYPE UUID USING "course_id"::UUID,
ALTER COLUMN "product_ids" DROP DEFAULT,
ALTER COLUMN "product_ids" SET DATA TYPE UUID[] USING "product_ids"::UUID[],
ALTER COLUMN "product_ids" SET DEFAULT ARRAY[]::UUID[];

-- AlterTable
ALTER TABLE "api"."Leads"
ALTER COLUMN "id" SET DEFAULT gen_random_uuid(),
ALTER COLUMN "id" SET DATA TYPE UUID USING "id"::UUID,
ALTER COLUMN "page_id" SET DATA TYPE UUID USING "page_id"::UUID,
ALTER COLUMN "owner_id" SET DATA TYPE UUID USING "owner_id"::UUID;

-- AlterTable
ALTER TABLE "api"."PageBuilds"
ALTER COLUMN "id" SET DEFAULT gen_random_uuid(),
ALTER COLUMN "id" SET DATA TYPE UUID USING "id"::UUID,
ALTER COLUMN "page_id" SET DATA TYPE UUID USING "page_id"::UUID;

-- AlterTable
ALTER TABLE "api"."PagePacks"
ALTER COLUMN "id" SET DEFAULT gen_random_uuid(),
ALTER COLUMN "id" SET DATA TYPE UUID USING "id"::UUID,
ALTER COLUMN "owner_id" SET DATA TYPE UUID USING "owner_id"::UUID,
ALTER COLUMN "project_id" SET DATA TYPE UUID USING "project_id"::UUID;

-- AlterTable
ALTER TABLE "api"."Pages"
ALTER COLUMN "id" SET DEFAULT gen_random_uuid(),
ALTER COLUMN "id" SET DATA TYPE UUID USING "id"::UUID,
ALTER COLUMN "project_id" SET DATA TYPE UUID USING "project_id"::UUID,
ALTER COLUMN "domain_id" SET DATA TYPE UUID USING "domain_id"::UUID,
ALTER COLUMN "funnel_id" SET DATA TYPE UUID USING "funnel_id"::UUID,
ALTER COLUMN "pack_id" SET DATA TYPE UUID USING "pack_id"::UUID,
ALTER COLUMN "product_ids" DROP DEFAULT,
ALTER COLUMN "product_ids" SET DATA TYPE UUID[] USING "product_ids"::UUID[],
ALTER COLUMN "product_ids" SET DEFAULT ARRAY[]::UUID[],
ALTER COLUMN "original_id" SET DATA TYPE UUID USING "original_id"::UUID;

-- AlterTable
ALTER TABLE "api"."Projects"
ALTER COLUMN "id" SET DEFAULT gen_random_uuid(),
ALTER COLUMN "id" SET DATA TYPE UUID USING "id"::UUID,
ALTER COLUMN "owner_id" SET DATA TYPE UUID USING "owner_id"::UUID;

-- AlterTable
ALTER TABLE "api"."Sales"
ALTER COLUMN "id" SET DEFAULT gen_random_uuid(),
ALTER COLUMN "id" SET DATA TYPE UUID USING "id"::UUID,
ALTER COLUMN "page_id" SET DATA TYPE UUID USING "page_id"::UUID,
ALTER COLUMN "lead_id" SET DATA TYPE UUID USING "lead_id"::UUID,
ALTER COLUMN "owner_id" SET DATA TYPE UUID USING "owner_id"::UUID;

-- AlterTable
ALTER TABLE "api"."UserInfos"
ALTER COLUMN "id" SET DEFAULT gen_random_uuid(),
ALTER COLUMN "id" SET DATA TYPE UUID USING "id"::UUID,
ALTER COLUMN "owner_id" SET DATA TYPE UUID USING "owner_id"::UUID;

-- AlterTable
ALTER TABLE "api"."UserSessions" 
ALTER COLUMN "id" SET DEFAULT gen_random_uuid(),
ALTER COLUMN "id" SET DATA TYPE UUID USING "id"::UUID,
ALTER COLUMN "user_id" SET DATA TYPE UUID USING "user_id"::UUID;

-- AlterTable
ALTER TABLE "api"."Users"
ALTER COLUMN "id" SET DEFAULT gen_random_uuid(),
ALTER COLUMN "id" SET DATA TYPE UUID USING "id"::UUID,
ALTER COLUMN "email" SET DATA TYPE CITEXT;

-- AlterTable
ALTER TABLE "api"."Packs"
ALTER COLUMN "id" SET DEFAULT gen_random_uuid(),
ALTER COLUMN "id" SET DATA TYPE UUID USING "id"::UUID,
ALTER COLUMN "owner_id" SET DATA TYPE UUID USING "owner_id"::UUID;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Addresses_user_id_idx" ON "api"."Addresses" USING HASH ("user_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Cloakers_project_id_idx" ON "api"."Cloakers" USING HASH ("project_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Cloakers_domain_id_idx" ON "api"."Cloakers" USING HASH ("domain_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Domains_owner_id_idx" ON "api"."Domains" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Domains_project_id_idx" ON "api"."Domains" USING HASH ("project_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Domains_page_id_idx" ON "api"."Domains" USING HASH ("page_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "FunnelEdges_from_node_id_idx" ON "api"."FunnelEdges" USING HASH ("from_node_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "FunnelEdges_to_node_id_idx" ON "api"."FunnelEdges" USING HASH ("to_node_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "FunnelNodes_page_id_idx" ON "api"."FunnelNodes" USING HASH ("page_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "FunnelNodes_funnel_id_idx" ON "api"."FunnelNodes" USING HASH ("funnel_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Funnels_project_id_idx" ON "api"."Funnels" USING HASH ("project_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Leads_owner_id_idx" ON "api"."Leads" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "PageBuilds_page_id_idx" ON "api"."PageBuilds" USING HASH ("page_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "PagePacks_project_id_idx" ON "api"."PagePacks" USING HASH ("project_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "PagePacks_owner_id_idx" ON "api"."PagePacks" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Pages_project_id_idx" ON "api"."Pages" USING HASH ("project_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Pages_funnel_id_idx" ON "api"."Pages" USING HASH ("funnel_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Projects_owner_id_idx" ON "api"."Projects" USING HASH ("owner_id");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Users_email_key" ON "api"."Users"("email");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Users_email_idx" ON "api"."Users" USING HASH ("email");

-- AddForeignKey
ALTER TABLE "api"."Sales" ADD CONSTRAINT "Sales_page_id_fkey" FOREIGN KEY ("page_id") REFERENCES "api"."Pages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."Sales" ADD CONSTRAINT "Sales_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "api"."Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."UserInfos" ADD CONSTRAINT "UserInfos_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "api"."Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."Leads" ADD CONSTRAINT "Leads_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "api"."Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."Leads" ADD CONSTRAINT "Leads_page_id_fkey" FOREIGN KEY ("page_id") REFERENCES "api"."Pages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."Addresses" ADD CONSTRAINT "Addresses_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "api"."Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."Cloakers" ADD CONSTRAINT "Cloakers_ad_page_id_fkey" FOREIGN KEY ("ad_page_id") REFERENCES "api"."Pages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."Cloakers" ADD CONSTRAINT "Cloakers_domain_id_fkey" FOREIGN KEY ("domain_id") REFERENCES "api"."Domains"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."Cloakers" ADD CONSTRAINT "Cloakers_neutral_page_id_fkey" FOREIGN KEY ("neutral_page_id") REFERENCES "api"."Pages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."Cloakers" ADD CONSTRAINT "Cloakers_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "api"."Projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."Domains" ADD CONSTRAINT "Domains_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "api"."Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."Domains" ADD CONSTRAINT "Domains_page_id_fkey" FOREIGN KEY ("page_id") REFERENCES "api"."Pages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."Domains" ADD CONSTRAINT "Domains_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "api"."Projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."FunnelEdges" ADD CONSTRAINT "FunnelEdges_from_node_id_fkey" FOREIGN KEY ("from_node_id") REFERENCES "api"."FunnelNodes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."FunnelEdges" ADD CONSTRAINT "FunnelEdges_to_node_id_fkey" FOREIGN KEY ("to_node_id") REFERENCES "api"."FunnelNodes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."FunnelNodes" ADD CONSTRAINT "FunnelNodes_page_id_fkey" FOREIGN KEY ("page_id") REFERENCES "api"."Pages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."FunnelNodes" ADD CONSTRAINT "FunnelNodes_funnel_id_fkey" FOREIGN KEY ("funnel_id") REFERENCES "api"."Funnels"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."Funnels" ADD CONSTRAINT "Funnels_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "api"."Projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."Funnels" ADD CONSTRAINT "Funnels_domain_id_fkey" FOREIGN KEY ("domain_id") REFERENCES "api"."Domains"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."Funnels" ADD CONSTRAINT "Funnels_original_id_fkey" FOREIGN KEY ("original_id") REFERENCES "api"."Funnels"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."Funnels" ADD CONSTRAINT "Funnels_start_node_id_fkey" FOREIGN KEY ("start_node_id") REFERENCES "api"."FunnelNodes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."Funnels" ADD CONSTRAINT "Funnels_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "api"."Courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."PageBuilds" ADD CONSTRAINT "PageBuilds_page_id_fkey" FOREIGN KEY ("page_id") REFERENCES "api"."Pages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."Pages" ADD CONSTRAINT "Pages_original_id_fkey" FOREIGN KEY ("original_id") REFERENCES "api"."Pages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."Pages" ADD CONSTRAINT "Pages_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "api"."Projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."Pages" ADD CONSTRAINT "Pages_domain_id_fkey" FOREIGN KEY ("domain_id") REFERENCES "api"."Domains"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."Pages" ADD CONSTRAINT "Pages_funnel_id_fkey" FOREIGN KEY ("funnel_id") REFERENCES "api"."Funnels"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."Pages" ADD CONSTRAINT "Pages_pack_id_fkey" FOREIGN KEY ("pack_id") REFERENCES "api"."PagePacks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."Projects" ADD CONSTRAINT "Projects_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "api"."Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."UserSessions" ADD CONSTRAINT "UserSessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "api"."Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."PagePacks" ADD CONSTRAINT "PagePacks_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "api"."Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."PagePacks" ADD CONSTRAINT "PagePacks_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "api"."Projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "api"."Packs" ADD CONSTRAINT "Packs_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "api"."Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
