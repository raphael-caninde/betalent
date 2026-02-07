-- DropForeignKey
ALTER TABLE "crm"."AppliedTags" DROP CONSTRAINT "AppliedTags_tag_id_fkey";


-- AddForeignKey
ALTER TABLE "crm"."AppliedTags" ADD CONSTRAINT "AppliedTags_tag_id_fkey" FOREIGN KEY ("tag_id") REFERENCES "crm"."Tags"("id") ON DELETE CASCADE ON UPDATE CASCADE;
