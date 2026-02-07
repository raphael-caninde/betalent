-- AlterTable
ALTER TABLE "identity"."users" ADD COLUMN     "marketing_emails_accepted_at" TIMESTAMP(3),
ADD COLUMN     "privacy_policy_accepted_at" TIMESTAMP(3),
ADD COLUMN     "terms_of_service_accepted_at" TIMESTAMP(3);
