-- AlterTable
ALTER TABLE "confined_spaces" ADD COLUMN     "workspace_id" UUID,
ALTER COLUMN "name" DROP NOT NULL;

-- AlterTable
ALTER TABLE "employees" ADD COLUMN     "workspace_id" UUID;

-- AddForeignKey
ALTER TABLE "confined_spaces" ADD CONSTRAINT "confined_spaces_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspaces"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspaces"("id") ON DELETE SET NULL ON UPDATE CASCADE;
