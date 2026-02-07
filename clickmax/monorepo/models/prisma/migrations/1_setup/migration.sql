-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "affiliates";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "api";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "crm";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "editor";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "events";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "flows";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "funnels";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "hermes";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "payments";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "products";

-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "citext" WITH SCHEMA "public";

-- CreateEnum
CREATE TYPE "affiliates"."AffiliationStatus" AS ENUM ('pending_registration', 'pending_seller', 'active', 'blocked');

-- CreateEnum
CREATE TYPE "affiliates"."CommissioningRule" AS ENUM ('query_params_only');

-- CreateEnum
CREATE TYPE "affiliates"."ConfigsStatus" AS ENUM ('pending', 'refused', 'blocked', 'approved');

-- CreateEnum
CREATE TYPE "affiliates"."OwnerApprovalStatus" AS ENUM ('pending', 'refused', 'approved');

-- CreateEnum
CREATE TYPE "api"."FunnelCategories" AS ENUM ('basic', 'premium', 'special');

-- CreateEnum
CREATE TYPE "api"."PageCategories" AS ENUM ('basic', 'premium', 'special');

-- CreateEnum
CREATE TYPE "api"."UserStatus" AS ENUM ('pending', 'paused', 'canceled', 'refused', 'blocked', 'approved');

-- CreateEnum
CREATE TYPE "crm"."Gender" AS ENUM ('male', 'female', 'other');

-- CreateEnum
CREATE TYPE "crm"."LeadStatus" AS ENUM ('created', 'visited', 'engaged', 'subscribed', 'in_cart', 'abandoned_cart', 'purchased', 'activated', 'upgraded', 'renewed', 'churned', 'referral', 'feedback_given');

-- CreateEnum
CREATE TYPE "crm"."EmailValidationStatus" AS ENUM ('pending', 'valid', 'invalid');

-- CreateEnum
CREATE TYPE "events"."QueueStatus" AS ENUM ('pending', 'processing', 'completed', 'failed');

-- CreateEnum
CREATE TYPE "flows"."InstanceStatus" AS ENUM ('failed', 'queued', 'pending', 'scheduled', 'finished', 'canceled');

-- CreateEnum
CREATE TYPE "flows"."FlowsMode" AS ENUM ('template', 'draft', 'scheduled', 'active', 'closed', 'archived');

-- CreateEnum
CREATE TYPE "flows"."StepType" AS ENUM ('action', 'collect', 'conditional', 'debug', 'delay', 'invoke', 'sequence', 'send_message', 'timeout', 'trigger', 'wait');

-- CreateEnum
CREATE TYPE "flows"."FlowCategory" AS ENUM ('atendimento', 'vendas', 'suporte', 'marketing', 'cobranca', 'onboarding', 'retencao', 'pesquisa', 'agendamento', 'qualificacao', 'feedback', 'notificacao', 'integracao', 'teste', 'outro');

-- CreateEnum
CREATE TYPE "funnels"."NodeTypes" AS ENUM ('traffic', 'product', 'conditional', 'thankyou');

-- CreateEnum
CREATE TYPE "funnels"."EdgeTypes" AS ENUM ('traffic', 'product', 'conditional');

-- CreateEnum
CREATE TYPE "funnels"."Handles" AS ENUM ('upsell', 'downsell', 'truthy', 'falsy');

-- CreateEnum
CREATE TYPE "hermes"."MessageFormat" AS ENUM ('text', 'image', 'video', 'audio', 'file', 'gif', 'button', 'html', 'emailTemplate', 'attachment');

-- CreateEnum
CREATE TYPE "hermes"."MessageMode" AS ENUM ('broadcast', 'transactional', 'individual', 'group', 'system');

-- CreateEnum
CREATE TYPE "hermes"."MessagePlatform" AS ENUM ('email', 'whatsapp', 'telegram');

-- CreateEnum
CREATE TYPE "hermes"."EmailStreamType" AS ENUM ('broadcasts', 'transactional', 'inbound');

-- CreateEnum
CREATE TYPE "hermes"."MessageService" AS ENUM ('workflows', 'broadcast', 'individual');

-- CreateEnum
CREATE TYPE "hermes"."MessageInstanceStatus" AS ENUM ('queued', 'sent', 'delivered', 'failed', 'visualized');

-- CreateEnum
CREATE TYPE "hermes"."EmailFailedStatus" AS ENUM ('HardBounce', 'SoftBounce', 'SpamNotification', 'VirusNotification', 'Unknown', 'BadEmailAddress', 'Blocked', 'DMARCPolicy', 'InboundError', 'SMTPApiError', 'DnsError');

-- CreateEnum
CREATE TYPE "payments"."PlansSubscriptionChangesType" AS ENUM ('Pause', 'Cancel');

-- CreateEnum
CREATE TYPE "payments"."PlansSubscriptionChangesStatus" AS ENUM ('pending', 'waitingTillExpiration', 'paused', 'failed', 'canceled');

-- CreateEnum
CREATE TYPE "payments"."BankAccountType" AS ENUM ('savings', 'checking');

-- CreateEnum
CREATE TYPE "payments"."AccountType" AS ENUM ('individual', 'company');

-- CreateEnum
CREATE TYPE "payments"."TransactionType" AS ENUM ('credit', 'pix', 'boleto');

-- CreateEnum
CREATE TYPE "payments"."WithdrawStatus" AS ENUM ('pending', 'completed', 'canceled', 'failed');

-- CreateEnum
CREATE TYPE "payments"."CoproductionSplitStatus" AS ENUM ('pending', 'completed', 'canceled', 'failed');

-- CreateEnum
CREATE TYPE "products"."ProductType" AS ENUM ('external', 'internal');

-- CreateEnum
CREATE TYPE "products"."OfferType" AS ENUM ('community', 'course', 'ebook', 'event', 'physical', 'other', 'services', 'software', 'consultancy', 'mentorship');

-- CreateEnum
CREATE TYPE "products"."OfferCurrency" AS ENUM ('BRL', 'EUR', 'USD');

-- CreateEnum
CREATE TYPE "products"."OfferStatus" AS ENUM ('pending', 'refused', 'blocked', 'approved', 'incomplete', 'archived');

-- CreateEnum
CREATE TYPE "products"."CoproductionStatus" AS ENUM ('active', 'blocked');

-- CreateEnum
CREATE TYPE "products"."DeliverablesCategory" AS ENUM ('file', 'link', 'event', 'email', 'membership');

-- CreateTable
CREATE TABLE "affiliates"."Affiliations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "email" VARCHAR NOT NULL,
    "commission" INTEGER NOT NULL,
    "status" "affiliates"."AffiliationStatus" NOT NULL,
    "hash" VARCHAR NOT NULL,
    "is_suspended" BOOLEAN NOT NULL DEFAULT FALSE,
    "owner_id" UUID NOT NULL,
    "affiliate_id" UUID,
    "offer_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    CONSTRAINT "Affiliations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "affiliates"."Configs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "hash" VARCHAR NOT NULL,
    "description" TEXT,
    "about" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT FALSE,
    "is_editable_project" BOOLEAN NOT NULL DEFAULT FALSE,
    "is_on_marketplace" BOOLEAN NOT NULL DEFAULT FALSE,
    "thumbnail" VARCHAR,
    "config" JSONB,
    "tags" VARCHAR[] DEFAULT ARRAY[]::VARCHAR[],
    "commissioning_rule" "affiliates"."CommissioningRule" NOT NULL DEFAULT 'query_params_only',
    "main_offer" UUID,
    "status" "affiliates"."ConfigsStatus" NOT NULL DEFAULT 'pending',
    "is_manual_approval" BOOLEAN NOT NULL DEFAULT FALSE,
    "is_notification_allowed" BOOLEAN NOT NULL DEFAULT FALSE,
    "is_buyer_data_allowed" BOOLEAN NOT NULL DEFAULT FALSE,
    "support_email" VARCHAR(255),
    "is_global_commission_active" BOOLEAN NOT NULL DEFAULT FALSE,
    "is_featured" BOOLEAN NOT NULL DEFAULT FALSE,
    "featured_at" TIMESTAMP(6),
    "refused_reason" VARCHAR,
    "internal_notes" VARCHAR,
    "moderator_id" UUID,
    "moderated_at" TIMESTAMP(6),
    "project_id" UUID NOT NULL,
    "owner_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    CONSTRAINT "Configs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "affiliates"."Offers" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "commission" INTEGER NOT NULL,
    "hash" VARCHAR,
    "is_active" BOOLEAN NOT NULL DEFAULT FALSE,
    "owner_id" UUID NOT NULL,
    "config_id" UUID,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    CONSTRAINT "Offers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "affiliates"."DuplicatedProjects" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "owner_id" UUID NOT NULL,
    "config_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    CONSTRAINT "DuplicatedProjects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "affiliates"."AffiliatesMessages" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "material" TEXT,
    "read_by" VARCHAR[] DEFAULT (ARRAY[]::CHARACTER VARYING[])::character varying(64) [],
    "project_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AffiliatesMessages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "affiliates"."ProjectAffiliations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "owner_approval_status" "affiliates"."OwnerApprovalStatus" NOT NULL DEFAULT 'pending',
    "request_message" VARCHAR,
    "affiliate_name" VARCHAR,
    "email" CITEXT,
    "is_suspended" BOOLEAN NOT NULL DEFAULT FALSE,
    "affiliate_id" UUID NOT NULL,
    "owner_id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "config_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    CONSTRAINT "ProjectAffiliations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "api"."Addresses" (
    "id" VARCHAR NOT NULL,
    "user_id" VARCHAR,
    "country" VARCHAR,
    "city" VARCHAR,
    "state" VARCHAR,
    "zip_code" VARCHAR,
    "street" VARCHAR,
    "number" VARCHAR,
    "neighborhood" VARCHAR,
    "complement" VARCHAR,
    "deleted_at" TIMESTAMP(6),
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Addresses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "api"."Cloakers" (
    "id" VARCHAR NOT NULL,
    "name" VARCHAR NOT NULL,
    "route" VARCHAR,
    "active" BOOLEAN NOT NULL DEFAULT TRUE,
    "filters" JSONB,
    "neutral_page_type" VARCHAR,
    "neutral_page_url" VARCHAR,
    "ad_page_type" VARCHAR,
    "ad_page_url" VARCHAR,
    "options" JSONB,
    "ad_page_id" VARCHAR,
    "domain_id" VARCHAR,
    "neutral_page_id" VARCHAR,
    "project_id" VARCHAR,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    CONSTRAINT "Cloakers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "api"."Courses" (
    "id" VARCHAR NOT NULL,
    "code" VARCHAR NOT NULL,
    "expire_at" TIMESTAMP(6),
    "deleted_at" TIMESTAMP(6),
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Courses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "api"."Domains" (
    "id" VARCHAR NOT NULL,
    "name" VARCHAR NOT NULL,
    "status" VARCHAR NOT NULL,
    "origin" VARCHAR NOT NULL,
    "reseller" BOOLEAN NOT NULL DEFAULT FALSE,
    "options" JSONB,
    "postmark_domain_id" INTEGER,
    "postmark_verified" BOOLEAN NOT NULL DEFAULT FALSE,
    "owner_id" VARCHAR,
    "page_id" VARCHAR,
    "project_id" VARCHAR,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    "checked_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Domains_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "api"."FunnelEdges" (
    "id" VARCHAR NOT NULL,
    "type" VARCHAR,
    "configs" JSONB,
    "from_node_id" VARCHAR,
    "to_node_id" VARCHAR,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    CONSTRAINT "FunnelEdges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "api"."FunnelNodes" (
    "id" VARCHAR NOT NULL,
    "type" VARCHAR NOT NULL,
    "end" BOOLEAN NOT NULL DEFAULT FALSE,
    "total_views" INTEGER NOT NULL DEFAULT 0,
    "page_id" VARCHAR,
    "funnel_id" VARCHAR,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    CONSTRAINT "FunnelNodes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "api"."Funnels" (
    "id" VARCHAR NOT NULL,
    "project_id" VARCHAR,
    "domain_id" VARCHAR,
    "original_id" VARCHAR,
    "name" VARCHAR NOT NULL,
    "path" VARCHAR NOT NULL,
    "test_mode" BOOLEAN NOT NULL DEFAULT FALSE,
    "active" BOOLEAN NOT NULL DEFAULT TRUE,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "start_node_id" VARCHAR,
    "template" BOOLEAN NOT NULL DEFAULT FALSE,
    "deleted_at" TIMESTAMP(6),
    "shared_name" VARCHAR,
    "token" VARCHAR,
    "unique_share" BOOLEAN DEFAULT FALSE,
    "times_shared" INTEGER NOT NULL DEFAULT 0,
    "shared_at" TIMESTAMP(6),
    "description" VARCHAR,
    "type" VARCHAR,
    "image_url" VARCHAR,
    "shared_info" JSONB,
    "course_id" VARCHAR,
    "steps" INTEGER NOT NULL DEFAULT 0,
    "product_ids" VARCHAR[] DEFAULT (ARRAY[]::CHARACTER VARYING[])::character varying(64) [],
    "videos" JSONB[],
    "show_videos" BOOLEAN NOT NULL DEFAULT FALSE,
    "category" "api"."FunnelCategories",
    CONSTRAINT "Funnels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "api"."Leads" (
    "id" VARCHAR NOT NULL,
    "full_name" VARCHAR,
    "email" VARCHAR,
    "telephone" VARCHAR,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "page_id" VARCHAR,
    "configs" JSONB,
    "owner_id" VARCHAR,
    CONSTRAINT "Leads_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "api"."PageBuilds" (
    "id" VARCHAR NOT NULL,
    "page_id" VARCHAR,
    "html" TEXT NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PageBuilds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "api"."Pages" (
    "id" VARCHAR NOT NULL,
    "project_id" VARCHAR,
    "domain_id" VARCHAR,
    "funnel_id" VARCHAR,
    "pack_id" VARCHAR,
    "name" VARCHAR NOT NULL,
    "description" VARCHAR,
    "slug" VARCHAR NOT NULL,
    "type" VARCHAR NOT NULL,
    "tags" VARCHAR[] DEFAULT (ARRAY[]::CHARACTER VARYING[])::character varying(64) [],
    "body" TEXT,
    "main_css" TEXT,
    "section_css" TEXT,
    "seo_name" VARCHAR,
    "seo_description" VARCHAR,
    "seo_key_words" VARCHAR,
    "template" BOOLEAN NOT NULL DEFAULT FALSE,
    "published" BOOLEAN NOT NULL DEFAULT FALSE,
    "is_main_pack_page" BOOLEAN NOT NULL DEFAULT FALSE,
    "hex" VARCHAR(6) NOT NULL DEFAULT 'D8DAE0',
    "category" "api"."PageCategories",
    "product_ids" VARCHAR[] DEFAULT (ARRAY[]::CHARACTER VARYING[])::character varying(64) [],
    "has_priority" BOOLEAN NOT NULL DEFAULT FALSE,
    "active" BOOLEAN NOT NULL DEFAULT TRUE,
    "is_search_engines_enabled" BOOLEAN NOT NULL DEFAULT FALSE,
    "social_media_share_company_name" VARCHAR,
    "social_media_share_title" VARCHAR,
    "social_media_share_description" VARCHAR,
    "configs" JSONB,
    "editor_version" VARCHAR,
    "script" TEXT,
    "original_id" VARCHAR,
    "shared_info" JSONB,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    CONSTRAINT "Pages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "api"."Projects" (
    "id" VARCHAR NOT NULL,
    "owner_id" VARCHAR,
    "name" VARCHAR NOT NULL,
    "slug" VARCHAR NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT TRUE,
    "image_icon_url" VARCHAR,
    "image_cover_url" VARCHAR,
    "configs" JSONB,
    "setup" JSONB DEFAULT '{"funnelId": null, "checkoutLink": null, "confirmedWebhook": false, "useClickmaxDomain": false}',
    "is_imported" BOOLEAN NOT NULL DEFAULT FALSE,
    "is_default" BOOLEAN NOT NULL DEFAULT FALSE,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    CONSTRAINT "Projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "api"."Sales" (
    "id" VARCHAR NOT NULL,
    "product" VARCHAR,
    "value" INTEGER,
    "lead_id" VARCHAR,
    "page_id" VARCHAR,
    "owner_id" VARCHAR,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Sales_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "api"."UserInfos" (
    "id" VARCHAR NOT NULL,
    "cpf" VARCHAR,
    "birth_date" DATE,
    "owner_id" VARCHAR,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "UserInfos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "api"."UserSessions" (
    "id" VARCHAR NOT NULL,
    "ip_address" VARCHAR,
    "user_agent" VARCHAR,
    "user_id" VARCHAR,
    "login_at" TIMESTAMP(6),
    CONSTRAINT "UserSessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "api"."Users" (
    "id" VARCHAR NOT NULL,
    "first_name" VARCHAR NOT NULL,
    "last_name" VARCHAR NOT NULL,
    "email" VARCHAR NOT NULL,
    "password" VARCHAR NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT TRUE,
    "status" "api"."UserStatus" NOT NULL DEFAULT 'approved',
    "refused_reason" VARCHAR,
    "token" VARCHAR,
    "image_url" VARCHAR,
    "code" JSONB,
    "template" BOOLEAN NOT NULL DEFAULT FALSE,
    "phone" VARCHAR,
    "imported" BOOLEAN,
    "invited" BOOLEAN,
    "admin" BOOLEAN NOT NULL DEFAULT FALSE,
    "plan_duration" VARCHAR,
    "kyc" JSONB,
    "configs" JSONB,
    "is_featured" BOOLEAN NOT NULL DEFAULT FALSE,
    "featured_at" TIMESTAMP(6),
    "moderator_id" UUID,
    "moderated_at" TIMESTAMP(6),
    "mobile_token" VARCHAR(127),
    "last_seen" TIMESTAMP(6),
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "api"."PagePacks" (
    "id" VARCHAR NOT NULL,
    "owner_id" VARCHAR NOT NULL,
    "project_id" VARCHAR NOT NULL,
    "name" VARCHAR NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT TRUE,
    "hex" VARCHAR(6) NOT NULL DEFAULT 'D8DAE0',
    "category" "api"."PageCategories",
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    CONSTRAINT "PagePacks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "api"."Packs" (
    "id" VARCHAR NOT NULL,
    "owner_id" VARCHAR NOT NULL,
    "name" VARCHAR NOT NULL,
    "funnels" UUID [] DEFAULT ARRAY[]::UUID [],
    "pages" UUID [] DEFAULT ARRAY[]::UUID [],
    "cloakers" UUID [] DEFAULT ARRAY[]::UUID [],
    "assets" UUID [] DEFAULT ARRAY[]::UUID [],
    "flows" UUID [] DEFAULT ARRAY[]::UUID [],
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    CONSTRAINT "Packs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crm"."LeadActivity" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "lead_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "event_name" TEXT NOT NULL,
    "meta" JSONB,
    "aggregate_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "LeadActivity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crm"."PublicIngestLinks" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "url_token" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT TRUE,
    "owner_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PublicIngestLinks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crm"."LeadSubmissions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "lead_id" UUID NOT NULL,
    "cookie" TEXT,
    "utm_source" TEXT,
    "utm_medium" TEXT,
    "utm_campaign" TEXT,
    "utm_content" TEXT,
    "utm_term" TEXT,
    "referer" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "LeadSubmissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crm"."Leads" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "name" TEXT,
    "ip_address" TEXT,
    "user_info" JSONB,
    "language" TEXT,
    "email" TEXT,
    "secondary_email" TEXT,
    "telephone" TEXT,
    "whatsapp_number" TEXT,
    "telegram_id" BIGINT,
    "city" TEXT,
    "state" TEXT,
    "address" TEXT,
    "delivery" TEXT,
    "status" "crm"."LeadStatus" NOT NULL DEFAULT 'created',
    "gender_identity" "crm"."Gender",
    "preferences" JSONB,
    "profession" TEXT,
    "birthday" DATE,
    "client" BOOLEAN NOT NULL DEFAULT FALSE,
    "score" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "lgpd_approved" BOOLEAN NOT NULL DEFAULT FALSE,
    "visitors" VARCHAR(64) [] DEFAULT ARRAY[]::VARCHAR(64) [],
    "document" TEXT,
    "public_ingest_link_id" UUID,
    "owner_id" UUID NOT NULL,
    "project_id" UUID,
    "page_id" UUID,
    "funnel_id" UUID,
    "email_status" "crm"."EmailValidationStatus" NOT NULL DEFAULT 'pending',
    "email_validated_at" TIMESTAMP(3),
    "email_invalid_reason" TEXT,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Leads_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crm"."Tags" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "name" TEXT NOT NULL,
    "system" BOOLEAN NOT NULL DEFAULT FALSE,
    "color" VARCHAR(6) NOT NULL DEFAULT 'A821D8',
    "owner_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Tags_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crm"."AppliedTags" (
    "payload" JSONB,
    "schema" TEXT,
    "lead_id" UUID NOT NULL,
    "tag_id" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AppliedTags_pkey" PRIMARY KEY ("lead_id", "tag_id")
);

-- CreateTable
CREATE TABLE "crm"."Lists" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "filter" JSONB NOT NULL,
    "favorite" BOOLEAN NOT NULL DEFAULT FALSE,
    "owner_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Lists_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crm"."KanbanSettings" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "name" TEXT NOT NULL,
    "is_main" BOOLEAN NOT NULL DEFAULT FALSE,
    "description" TEXT,
    "color" VARCHAR(6) NOT NULL DEFAULT 'A821D8',
    "owner_id" UUID NOT NULL,
    CONSTRAINT "KanbanSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crm"."KanbanSettingsTags" (
    "position" INTEGER NOT NULL,
    "kanban_settings_id" UUID NOT NULL,
    "tag_id" UUID NOT NULL,
    CONSTRAINT "KanbanSettingsTags_pkey" PRIMARY KEY (
        "kanban_settings_id",
        "tag_id"
    )
);

-- CreateTable
CREATE TABLE "editor"."AssetFolders" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "name" VARCHAR NOT NULL,
    "is_global" BOOLEAN NOT NULL DEFAULT FALSE,
    "user_id" UUID NOT NULL,
    "project_id" UUID,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    CONSTRAINT "AssetFolders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "editor"."Assets" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "name" VARCHAR NOT NULL,
    "alt" VARCHAR NOT NULL,
    "path" VARCHAR NOT NULL,
    "type" VARCHAR NOT NULL,
    "size" INTEGER NOT NULL DEFAULT 0,
    "user_id" UUID NOT NULL,
    "folder_id" UUID,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    CONSTRAINT "Assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "editor"."AssetsAssociations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "asset_id" UUID,
    "project_id" UUID,
    "product_id" UUID,
    "affiliate_id" UUID,
    "user_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    CONSTRAINT "AssetsAssociations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "editor"."Pages" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "is_template" BOOLEAN NOT NULL DEFAULT FALSE,
    "user_id" UUID NOT NULL,
    "style_guide_id" UUID,
    "content_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Pages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "editor"."ContentVersions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "model" JSONB,
    "content_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ContentVersions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "editor"."Contents" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "model" JSONB,
    "css" TEXT,
    "html" TEXT,
    CONSTRAINT "Contents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "editor"."BlockTemplates" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "name" VARCHAR NOT NULL,
    "thumbnail" VARCHAR NOT NULL,
    "category" VARCHAR NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT FALSE,
    "content_id" UUID NOT NULL,
    "page_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "BlockTemplates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "editor"."StyleGuides" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "name" VARCHAR,
    "configs" JSONB NOT NULL,
    "css_path" VARCHAR NOT NULL,
    "user_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "StyleGuides_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "events"."Services" (
    "slug" VARCHAR(16) NOT NULL,
    "events" VARCHAR(64) [],
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_ping" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Services_pkey" PRIMARY KEY ("slug")
);

-- CreateTable
CREATE TABLE "events"."Messages" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "event" VARCHAR(64) NOT NULL,
    "payload" JSONB NOT NULL,
    "trace_context" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "events"."Queues" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "status" "events"."QueueStatus" NOT NULL DEFAULT 'pending',
    "realtime" BOOLEAN NOT NULL,
    "service_slug" VARCHAR(16) NOT NULL,
    "message_id" UUID NOT NULL,
    CONSTRAINT "Queues_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "events"."Errors" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "error" JSONB NOT NULL,
    "queue_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Errors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flows"."Flows" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "name" VARCHAR(255) NOT NULL,
    "mode" "flows"."FlowsMode" NOT NULL DEFAULT 'draft',
    "mode_meta" JSONB,
    "category" "flows"."FlowCategory" NOT NULL DEFAULT 'outro',
    "icon" VARCHAR,
    "goal" VARCHAR,
    "use_cases" VARCHAR,
    "share_id" VARCHAR(8),
    "share_single" BOOLEAN NOT NULL DEFAULT FALSE,
    "share_count" INTEGER NOT NULL DEFAULT 0,
    "scheduled_job_id" UUID,
    "project_id" UUID NOT NULL,
    "owner_id" UUID NOT NULL,
    "imported_id" UUID,
    "start_step_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Flows_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flows"."FlowsStep" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "type" "flows"."StepType" NOT NULL,
    "dependencies" TEXT [] DEFAULT ARRAY[]::TEXT [],
    "input" JSONB,
    "meta" JSONB,
    "action" VARCHAR(36),
    "trigger_event" VARCHAR(36),
    "trigger_event_match" JSONB,
    "trigger_extra_match" TEXT,
    "target" JSONB,
    "flow_id" UUID NOT NULL,
    CONSTRAINT "FlowsStep_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flows"."FlowInstances" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "status" "flows"."InstanceStatus" NOT NULL DEFAULT 'queued',
    "state" JSONB NOT NULL,
    "error" VARCHAR,
    "job_id" UUID,
    "flow_id" UUID NOT NULL,
    "owner_id" UUID NOT NULL,
    "position_id" UUID NOT NULL,
    "history" UUID [] DEFAULT ARRAY[]::UUID [],
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FlowInstances_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "funnels"."Edges" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "type" "funnels"."EdgeTypes" NOT NULL,
    "direction" "funnels"."Handles",
    "configs" JSONB NOT NULL DEFAULT '{}',
    "from_node_id" UUID NOT NULL,
    "to_node_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    CONSTRAINT "Edges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "funnels"."Funnels" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "owner_id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    CONSTRAINT "Funnels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "funnels"."Nodes" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "type" "funnels"."NodeTypes" NOT NULL,
    "handle" "funnels"."Handles",
    "start" BOOLEAN DEFAULT FALSE,
    "is_start_offer" BOOLEAN DEFAULT FALSE,
    "is_main_start_offer" BOOLEAN DEFAULT FALSE,
    "is_start_traffic" BOOLEAN DEFAULT FALSE,
    "is_main_start_traffic" BOOLEAN DEFAULT FALSE,
    "position" JSONB NOT NULL DEFAULT '{}',
    "tag_ids" VARCHAR[],
    "condition_ids" VARCHAR[],
    "offer_id" UUID,
    "page_id" UUID,
    "workflow_id" UUID,
    "funnel_id" UUID NOT NULL,
    "parent_node_id" UUID,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    CONSTRAINT "Nodes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hermes"."EmailStream" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "server_id" INTEGER NOT NULL,
    "postmark_id" CITEXT NOT NULL,
    "server_token" VARCHAR(36) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "description" VARCHAR(255),
    "stream_type" "hermes"."EmailStreamType" NOT NULL,
    "owner_id" UUID NOT NULL,
    CONSTRAINT "EmailStream_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hermes"."EmailSenderSignatures" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "postmark_id" INTEGER NOT NULL,
    "domain" VARCHAR(255) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "email_address" CITEXT NOT NULL,
    "reply_to_email_address" CITEXT,
    "confirmed" BOOLEAN NOT NULL,
    "owner_id" UUID NOT NULL,
    CONSTRAINT "EmailSenderSignatures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hermes"."Messages" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "name" VARCHAR(255),
    "platform" "hermes"."MessagePlatform" NOT NULL,
    "mode" "hermes"."MessageMode" NOT NULL,
    "service" "hermes"."MessageService" NOT NULL,
    "scheduled_at" TIMESTAMP(3),
    "scheduled_job_id" UUID,
    "last_sent_at" TIMESTAMP(3),
    "lead_ids" UUID [] DEFAULT ARRAY[]::UUID [],
    "list_ids" UUID [] DEFAULT ARRAY[]::UUID [],
    "owner_id" UUID NOT NULL,
    "whatsapp_instance_allocation_id" UUID,
    "telegram_bot_id" UUID,
    "email_stream_type" "hermes"."EmailStreamType",
    "email_subject" VARCHAR(255),
    "email_sender_signature_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hermes"."MessageContents" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "order" SMALLINT NOT NULL DEFAULT 0,
    "content" TEXT NOT NULL,
    "format" "hermes"."MessageFormat" NOT NULL DEFAULT 'text',
    "file_name" TEXT,
    "file_extension" TEXT,
    "delay_typing" DOUBLE PRECISION,
    "delay_message" DOUBLE PRECISION,
    "message_id" UUID NOT NULL,
    CONSTRAINT "MessageContents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hermes"."ButtonLink" (
    "id" CHAR(16) NOT NULL DEFAULT nanoid (16),
    "label" VARCHAR(255) NOT NULL,
    "browser_url" TEXT,
    "content_id" UUID NOT NULL,
    "first_click_at" TIMESTAMP(3),
    CONSTRAINT "ButtonLink_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hermes"."MessageInstances" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "status" "hermes"."MessageInstanceStatus" NOT NULL DEFAULT 'queued',
    "error" TEXT,
    "email_failed_status" "hermes"."EmailFailedStatus",
    "channel" VARCHAR(255),
    "reply_webhook" TEXT,
    "webhook_replied" BOOLEAN NOT NULL DEFAULT FALSE,
    "message_id" UUID NOT NULL,
    "lead_id" UUID NOT NULL,
    "extra_variables" JSONB,
    "job_id" UUID NOT NULL,
    "last_content_sent_id" VARCHAR(64),
    "queued_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "sent_at" TIMESTAMP(3),
    "delivered_at" TIMESTAMP(3),
    "visualized_at" TIMESTAMP(3),
    "failed_at" TIMESTAMP(3),
    CONSTRAINT "MessageInstances_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hermes"."TelegramBot" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "telegram_tid" BIGINT NOT NULL,
    "username" VARCHAR(255) NOT NULL,
    "token" VARCHAR(64) NOT NULL,
    "owner_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TelegramBot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hermes"."TelegramBotLead" (
    "bot_id" UUID NOT NULL,
    "lead_id" UUID NOT NULL,
    CONSTRAINT "TelegramBotLead_pkey" PRIMARY KEY ("bot_id", "lead_id")
);

-- CreateTable
CREATE TABLE "hermes"."WhatsAppInstances" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "instance_zid" VARCHAR(36) NOT NULL,
    "credentials" JSONB NOT NULL,
    "last_token_at" TIMESTAMP(3),
    "last_token_for" UUID,
    "owner_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finalized_at" TIMESTAMP(3),
    CONSTRAINT "WhatsAppInstances_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hermes"."WhatsAppInstanceAllocations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "phone_number" VARCHAR(20) NOT NULL,
    "disconnect_on_idle" BOOLEAN NOT NULL DEFAULT TRUE,
    "max_calls" INTEGER,
    "default_group_participant_phone_number" TEXT,
    "owner_id" UUID NOT NULL,
    "instance_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finalized_at" TIMESTAMP(3),
    CONSTRAINT "WhatsAppInstanceAllocations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments"."Gateways" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "external_id" VARCHAR(255),
    "name" VARCHAR(255) NOT NULL,
    "logo_url" VARCHAR(255) NOT NULL,
    "rate" INTEGER NOT NULL,
    "endpoint_url" VARCHAR(255) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT TRUE,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Gateways_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments"."GatewayHealths" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "status" VARCHAR(255) NOT NULL,
    "gateway_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "GatewayHealths_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments"."GatewayRates" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "rate" INTEGER NOT NULL,
    "start" TIMESTAMP(6) NOT NULL,
    "end" TIMESTAMP(6) NOT NULL,
    "gateway_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "GatewayRates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments"."Sellers" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "mcc" INTEGER NOT NULL,
    "account_type" "payments"."AccountType" NOT NULL,
    "first_name" VARCHAR(255) NOT NULL,
    "last_name" VARCHAR(255) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "telephone" JSONB NOT NULL DEFAULT '{ "countryCode": null, "areaCode": null, "number": null }',
    "address" JSONB NOT NULL DEFAULT '{ "street": null, "number": null, "neighborhood": null, "city": null, "state": null, "country": null, "zipCode": null, "referencePoint": null }',
    "document" VARCHAR(255) NOT NULL,
    "revenue" INTEGER NOT NULL DEFAULT 0,
    "birthdate" VARCHAR(10) NOT NULL,
    "business" JSONB,
    "statement_descriptor" VARCHAR(255) NOT NULL,
    "bank_account" JSONB NOT NULL DEFAULT '{ "bankCode": null, "agency": null, "agencyDigit": null,"account": null, "accountDigit": null, "type": null }',
    "profession" VARCHAR(255),
    "owner_monthly_income" INTEGER DEFAULT 0,
    "automated_payouts" BOOLEAN NOT NULL DEFAULT FALSE,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    CONSTRAINT "Sellers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments"."GatewaySellers" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "external_id" VARCHAR(255) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT TRUE,
    "antifraud" BOOLEAN NOT NULL DEFAULT FALSE,
    "rate" INTEGER NOT NULL,
    "seller_id" UUID NOT NULL,
    "gateway_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    CONSTRAINT "GatewaySellers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments"."GatewaySellerBankAccounts" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "external_id" VARCHAR(255) NOT NULL,
    "gateway_id" UUID NOT NULL,
    "seller_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "GatewaySellerBankAccounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments"."Buyers" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "name" VARCHAR(255) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "document" VARCHAR(255) NOT NULL,
    "address" JSONB NOT NULL DEFAULT '{ "street": null, "number": null, "neighborhood": null, "city": null, "state": null, "country": null, "zipCode": null }',
    "telephone" JSONB NOT NULL DEFAULT '{ "countryCode": null, "areaCode": null, "number": null }',
    "config" JSONB NOT NULL DEFAULT '{}',
    "visitors" VARCHAR(64) [] DEFAULT (ARRAY[]::CHARACTER VARYING[])::character varying(64) [],
    "lead_id" UUID,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Buyers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments"."GatewayBuyers" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "external_id" VARCHAR(255) NOT NULL,
    "buyer_id" UUID NOT NULL,
    "gateway_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "GatewayBuyers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments"."GatewayBuyerCards" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "external_id" VARCHAR(255) NOT NULL,
    "holder_name" VARCHAR(255) NOT NULL,
    "brand" VARCHAR(255) NOT NULL,
    "first_digits" VARCHAR(6) NOT NULL,
    "last_digits" VARCHAR(6) NOT NULL,
    "expiration_month" VARCHAR(2) NOT NULL,
    "expiration_year" VARCHAR(4) NOT NULL,
    "is_default" BOOLEAN NOT NULL DEFAULT FALSE,
    "gateway_buyer_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "GatewayBuyerCards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments"."Recurrences" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "frequency" VARCHAR NOT NULL,
    "interval" INTEGER NOT NULL DEFAULT 1,
    "duration" INTEGER NOT NULL DEFAULT 1,
    "tolerance_period" INTEGER NOT NULL,
    "grace_period" INTEGER NOT NULL,
    "amount" INTEGER NOT NULL DEFAULT 0,
    "setup_amount" INTEGER NOT NULL DEFAULT 0,
    "offer_id" UUID NOT NULL,
    "seller_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    CONSTRAINT "Recurrences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments"."GatewayRecurrences" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "external_id" VARCHAR(255) NOT NULL,
    "status" VARCHAR(255) NOT NULL,
    "recurrence_id" UUID NOT NULL,
    "gateway_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "GatewayRecurrences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments"."Subscriptions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "external_id" VARCHAR(255) NOT NULL,
    "status" VARCHAR(255) NOT NULL,
    "reason" VARCHAR(255),
    "gateway_recurrence_id" UUID NOT NULL,
    "gateway_buyer_id" UUID NOT NULL,
    "gateway_buyer_card_id" UUID,
    "tracking_id" UUID,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments"."Transactions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "external_id" VARCHAR(255) NOT NULL,
    "amount" INTEGER NOT NULL,
    "status" VARCHAR(255) NOT NULL,
    "type" "payments"."TransactionType" NOT NULL,
    "installments" INTEGER,
    "details" JSONB,
    "order_bump_ids" UUID [],
    "gateway_seller_id" UUID NOT NULL,
    "gateway_buyer_id" UUID NOT NULL,
    "gateway_buyer_card_id" UUID,
    "offer_id" UUID NOT NULL,
    "subscription_id" UUID,
    "tracking_id" UUID,
    "transactions_ids" UUID [] DEFAULT ARRAY[]::UUID [],
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments"."TransactionHistories" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "status" VARCHAR(255) NOT NULL,
    "payload" JSONB,
    "transaction_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TransactionHistories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments"."Withdraws" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "amount" INTEGER NOT NULL,
    "status" "payments"."WithdrawStatus" NOT NULL,
    "reason" VARCHAR(255),
    "is_automatic" BOOLEAN NOT NULL DEFAULT FALSE,
    "external_id" VARCHAR(255) NOT NULL,
    "gateway_seller_bank_account_id" UUID NOT NULL,
    "transferred_at" TIMESTAMP(6),
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Withdraws_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments"."CustomCheckouts" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "configs" JSONB NOT NULL DEFAULT '{}',
    "owner_id" UUID NOT NULL,
    "page_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CustomCheckouts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments"."CoproductionSplits" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "amount" INTEGER NOT NULL,
    "commission" INTEGER NOT NULL,
    "status" "payments"."CoproductionSplitStatus" NOT NULL,
    "transaction_id" UUID,
    "gateway_seller_id" UUID NOT NULL,
    "subscription_id" UUID,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CoproductionSplits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments"."AffiliateSplits" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "amount" INTEGER NOT NULL,
    "commission" INTEGER NOT NULL,
    "gateway_seller_id" UUID NOT NULL,
    "transaction_id" UUID,
    "subscription_id" UUID,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AffiliateSplits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments"."TransactionPosterioriSplits" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "percentage" DOUBLE PRECISION NOT NULL,
    "transaction_id" UUID NOT NULL,
    "gateway_seller_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TransactionPosterioriSplits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments"."Trackings" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "utm_source" VARCHAR(255),
    "utm_medium" VARCHAR(255),
    "utm_campaign" VARCHAR(255),
    "utm_term" VARCHAR(255),
    "utm_content" VARCHAR(255),
    "affiliation_hash" VARCHAR(255),
    "page_id" UUID,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Trackings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments"."PlansSubscriptionChanges" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "owner_id" UUID NOT NULL,
    "subscription_id" UUID NOT NULL,
    "type" "payments"."PlansSubscriptionChangesType" NOT NULL,
    "status" "payments"."PlansSubscriptionChangesStatus" NOT NULL DEFAULT 'pending',
    "reason" VARCHAR(255),
    "scheduled_expiration_date" TIMESTAMP(6),
    "canceled_at" TIMESTAMP(6),
    "failed_at" TIMESTAMP(6),
    "paused_at" TIMESTAMP(6),
    "error_message" VARCHAR(255),
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PlansSubscriptionChanges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products"."Combos" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "primary_offer_id" UUID NOT NULL,
    "sub_offer_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Combos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products"."Deliverables" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "url" VARCHAR,
    "title" VARCHAR,
    "description" VARCHAR,
    "type" VARCHAR,
    "category" "products"."DeliverablesCategory" NOT NULL DEFAULT 'file',
    "size" VARCHAR,
    "event" JSON,
    "email" JSON,
    "membership" JSON,
    "links" JSONB[],
    "owner_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    CONSTRAINT "Deliverables_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products"."Products" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "name" VARCHAR NOT NULL,
    "type" "products"."ProductType" NOT NULL DEFAULT 'external',
    "project_id" UUID NOT NULL,
    "owner_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    CONSTRAINT "Products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products"."OffersSupportEmail" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "email" VARCHAR NOT NULL,
    "owner_id" UUID NOT NULL,
    "verified_at" TIMESTAMP(6),
    "token" VARCHAR,
    CONSTRAINT "OffersSupportEmail_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products"."Offers" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "is_main" BOOLEAN NOT NULL DEFAULT FALSE,
    "hash" VARCHAR NOT NULL,
    "external_url" VARCHAR,
    "name" VARCHAR NOT NULL,
    "description" VARCHAR,
    "language" VARCHAR,
    "country" VARCHAR,
    "limit_to_refund" INTEGER,
    "support_email" VARCHAR,
    "offer_support_email_id" UUID,
    "currency" "products"."OfferCurrency" NOT NULL,
    "original_price" INTEGER NOT NULL,
    "new_price" INTEGER,
    "show_timer" BOOLEAN NOT NULL DEFAULT FALSE,
    "checkout_images" JSONB NOT NULL DEFAULT '{ "side": { "title": null, "type": null, "size": null }, "cover": { "title": null, "type": null, "size": null }, "product": { "title": null, "type": null, "size": null } }',
    "type" "products"."OfferType" NOT NULL,
    "status" "products"."OfferStatus" NOT NULL DEFAULT 'pending',
    "refused_reason" VARCHAR,
    "moderator_id" UUID,
    "moderated_at" TIMESTAMP(6),
    "internal_notes" VARCHAR,
    "payment_methods" JSONB NOT NULL DEFAULT '{ "pix": { "active": true }, "credit": { "active": true, "installments": 1 }, "boleto": { "active": true }, "recurrence": null }',
    "membership_data" JSONB NOT NULL DEFAULT '{}',
    "additional_info" JSONB NOT NULL DEFAULT '{}',
    "is_recurrent" BOOLEAN NOT NULL DEFAULT FALSE,
    "pending_moderation" BOOLEAN NOT NULL DEFAULT FALSE,
    "required_address" BOOLEAN NOT NULL DEFAULT TRUE,
    "default_commission" INTEGER,
    "default_installment" INTEGER NOT NULL DEFAULT 1,
    "sales_count" INTEGER NOT NULL DEFAULT 0,
    "first_sale_at" TIMESTAMP(3),
    "owner_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(6),
    CONSTRAINT "Offers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products"."OfferDeliverables" (
    "deliverables_id" UUID NOT NULL,
    "offer_id" UUID NOT NULL,
    CONSTRAINT "OfferDeliverables_pkey" PRIMARY KEY ("deliverables_id", "offer_id")
);

-- CreateTable
CREATE TABLE "products"."Coproductions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid (),
    "email" VARCHAR NOT NULL,
    "commission" INTEGER NOT NULL,
    "status" "products"."CoproductionStatus" NOT NULL,
    "owner_id" UUID NOT NULL,
    "offer_id" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Coproductions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Affiliations_owner_id_idx" ON "affiliates"."Affiliations" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "Affiliations_offer_id_idx" ON "affiliates"."Affiliations" USING HASH ("offer_id");

-- CreateIndex
CREATE INDEX "Affiliations_email_idx" ON "affiliates"."Affiliations" USING HASH ("email");

-- CreateIndex
CREATE INDEX "Affiliations_affiliate_id_idx" ON "affiliates"."Affiliations" USING HASH ("affiliate_id");

-- CreateIndex
CREATE INDEX "Configs_project_id_idx" ON "affiliates"."Configs" USING HASH ("project_id");

-- CreateIndex
CREATE INDEX "Configs_owner_id_idx" ON "affiliates"."Configs" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "Offers_config_id_idx" ON "affiliates"."Offers" USING HASH ("config_id");

-- CreateIndex
CREATE INDEX "Offers_owner_id_idx" ON "affiliates"."Offers" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "DuplicatedProjects_config_id_idx" ON "affiliates"."DuplicatedProjects" USING HASH ("config_id");

-- CreateIndex
CREATE INDEX "DuplicatedProjects_owner_id_idx" ON "affiliates"."DuplicatedProjects" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "AffiliatesMessages_project_id_idx" ON "affiliates"."AffiliatesMessages" USING HASH ("project_id");

-- CreateIndex
CREATE INDEX "ProjectAffiliations_affiliate_id_idx" ON "affiliates"."ProjectAffiliations" USING HASH ("affiliate_id");

-- CreateIndex
CREATE INDEX "ProjectAffiliations_owner_id_idx" ON "affiliates"."ProjectAffiliations" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "ProjectAffiliations_project_id_idx" ON "affiliates"."ProjectAffiliations" USING HASH ("project_id");

-- CreateIndex
CREATE INDEX "ProjectAffiliations_config_id_idx" ON "affiliates"."ProjectAffiliations" USING HASH ("config_id");

-- CreateIndex
CREATE INDEX "Addresses_user_id_idx" ON "api"."Addresses" USING HASH ("user_id");

-- CreateIndex
CREATE INDEX "Cloakers_project_id_idx" ON "api"."Cloakers" USING HASH ("project_id");

-- CreateIndex
CREATE INDEX "Cloakers_domain_id_idx" ON "api"."Cloakers" USING HASH ("domain_id");

-- CreateIndex
CREATE INDEX "Courses_code_idx" ON "api"."Courses" USING HASH ("code");

-- CreateIndex
CREATE UNIQUE INDEX "uq_Domains_name" ON "api"."Domains" ("name");

-- CreateIndex
CREATE INDEX "Domains_owner_id_idx" ON "api"."Domains" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "Domains_project_id_idx" ON "api"."Domains" USING HASH ("project_id");

-- CreateIndex
CREATE INDEX "Domains_page_id_idx" ON "api"."Domains" USING HASH ("page_id");

-- CreateIndex
CREATE INDEX "FunnelEdges_from_node_id_idx" ON "api"."FunnelEdges" USING HASH ("from_node_id");

-- CreateIndex
CREATE INDEX "FunnelEdges_to_node_id_idx" ON "api"."FunnelEdges" USING HASH ("to_node_id");

-- CreateIndex
CREATE INDEX "FunnelNodes_page_id_idx" ON "api"."FunnelNodes" USING HASH ("page_id");

-- CreateIndex
CREATE INDEX "FunnelNodes_funnel_id_idx" ON "api"."FunnelNodes" USING HASH ("funnel_id");

-- CreateIndex
CREATE INDEX "Funnels_project_id_idx" ON "api"."Funnels" USING HASH ("project_id");

-- CreateIndex
CREATE INDEX "Leads_owner_id_idx" ON "api"."Leads" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "PageBuilds_page_id_idx" ON "api"."PageBuilds" USING HASH ("page_id");

-- CreateIndex
CREATE INDEX "Pages_tags_idx" ON "api"."Pages" USING GIN ("tags");

-- CreateIndex
CREATE INDEX "Pages_project_id_idx" ON "api"."Pages" USING HASH ("project_id");

-- CreateIndex
CREATE INDEX "Pages_funnel_id_idx" ON "api"."Pages" USING HASH ("funnel_id");

-- CreateIndex
CREATE UNIQUE INDEX "Projects_slug_key" ON "api"."Projects" ("slug");

-- CreateIndex
CREATE INDEX "Projects_owner_id_idx" ON "api"."Projects" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "Sales_lead_id_idx" ON "api"."Sales" USING HASH ("lead_id");

-- CreateIndex
CREATE INDEX "Sales_owner_id_idx" ON "api"."Sales" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "UserInfos_owner_id_idx" ON "api"."UserInfos" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "UserSessions_user_id_idx" ON "api"."UserSessions" USING HASH ("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "Users_email_key" ON "api"."Users" ("email");

-- CreateIndex
CREATE INDEX "Users_email_idx" ON "api"."Users" USING HASH ("email");

-- CreateIndex
CREATE INDEX "Users_status_idx" ON "api"."Users" USING HASH ("status");

-- CreateIndex
CREATE INDEX "PagePacks_project_id_idx" ON "api"."PagePacks" USING HASH ("project_id");

-- CreateIndex
CREATE INDEX "PagePacks_owner_id_idx" ON "api"."PagePacks" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "Packs_owner_id_idx" ON "api"."Packs" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "LeadActivity_lead_id_idx" ON "crm"."LeadActivity" USING HASH ("lead_id");

-- CreateIndex
CREATE INDEX "PublicIngestLinks_url_token_idx" ON "crm"."PublicIngestLinks" USING HASH ("url_token");

-- CreateIndex
CREATE INDEX "PublicIngestLinks_owner_id_idx" ON "crm"."PublicIngestLinks" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "LeadSubmissions_lead_id_idx" ON "crm"."LeadSubmissions" USING HASH ("lead_id");

-- CreateIndex
CREATE INDEX "Leads_project_id_idx" ON "crm"."Leads" USING HASH ("project_id");

-- CreateIndex
CREATE INDEX "Leads_page_id_idx" ON "crm"."Leads" USING HASH ("page_id");

-- CreateIndex
CREATE INDEX "Leads_funnel_id_idx" ON "crm"."Leads" USING HASH ("funnel_id");

-- CreateIndex
CREATE INDEX "Leads_email_idx" ON "crm"."Leads" USING HASH ("email");

-- CreateIndex
CREATE INDEX "Leads_visitors_idx" ON "crm"."Leads" USING GIN ("visitors");

-- CreateIndex
CREATE UNIQUE INDEX "DELETE_CASO_APARECA_NA_MIGRACAO_email_owner_deleted_at" ON "crm"."Leads" ("owner_id", "email")
WHERE
    "deleted_at" IS NULL;

-- CreateIndex
CREATE INDEX "Tags_owner_id_idx" ON "crm"."Tags" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "AppliedTags_lead_id_idx" ON "crm"."AppliedTags" USING HASH ("lead_id");

-- CreateIndex
CREATE INDEX "AppliedTags_tag_id_idx" ON "crm"."AppliedTags" USING HASH ("tag_id");

-- CreateIndex
CREATE INDEX "Lists_owner_id_idx" ON "crm"."Lists" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "KanbanSettings_owner_id_idx" ON "crm"."KanbanSettings" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "idx_asset_folders_user_id" ON "editor"."AssetFolders" USING HASH ("user_id");

-- CreateIndex
CREATE INDEX "idx_assets_folder_id" ON "editor"."Assets" USING HASH ("folder_id");

-- CreateIndex
CREATE INDEX "idx_assets_user_id" ON "editor"."Assets" USING HASH ("user_id");

-- CreateIndex
CREATE INDEX "idx_assets_affiliate_id" ON "editor"."AssetsAssociations" USING HASH ("affiliate_id");

-- CreateIndex
CREATE INDEX "idx_assets_asset_id" ON "editor"."AssetsAssociations" USING HASH ("asset_id");

-- CreateIndex
CREATE INDEX "idx_assets_product_id" ON "editor"."AssetsAssociations" USING HASH ("product_id");

-- CreateIndex
CREATE INDEX "idx_assets_project_id" ON "editor"."AssetsAssociations" USING HASH ("project_id");

-- CreateIndex
CREATE INDEX "idx_pages_content_id" ON "editor"."Pages" USING HASH ("content_id");

-- CreateIndex
CREATE INDEX "idx_pages_style_guide_id" ON "editor"."Pages" USING HASH ("style_guide_id");

-- CreateIndex
CREATE INDEX "idx_pages_user_id" ON "editor"."Pages" USING HASH ("user_id");

-- CreateIndex
CREATE INDEX "idx_content_versions_content_id" ON "editor"."ContentVersions" USING HASH ("content_id");

-- CreateIndex
CREATE INDEX "idx_block_templates_content_id" ON "editor"."BlockTemplates" USING HASH ("content_id");

-- CreateIndex
CREATE INDEX "idx_block_templates_page_id" ON "editor"."BlockTemplates" USING HASH ("page_id");

-- CreateIndex
CREATE INDEX "idx_style_guides_user_id" ON "editor"."StyleGuides" USING HASH ("user_id");

-- CreateIndex
CREATE INDEX "Messages_event_idx" ON "events"."Messages" USING HASH ("event");

-- CreateIndex
CREATE INDEX "Queues_status_realtime_service_slug_idx" ON "events"."Queues" (
    "status",
    "realtime",
    "service_slug"
);

-- CreateIndex
CREATE INDEX "Errors_queue_id_idx" ON "events"."Errors" USING HASH ("queue_id");

-- CreateIndex
CREATE UNIQUE INDEX "Flows_share_id_key" ON "flows"."Flows" ("share_id");

-- CreateIndex
CREATE UNIQUE INDEX "Flows_start_step_id_key" ON "flows"."Flows" ("start_step_id");

-- CreateIndex
CREATE INDEX "Flows_owner_id_project_id_idx" ON "flows"."Flows" ("owner_id", "project_id");

-- CreateIndex
CREATE INDEX "Flows_share_id_idx" ON "flows"."Flows" USING HASH ("share_id");

-- CreateIndex
CREATE INDEX "Flows_start_step_id_idx" ON "flows"."Flows" USING HASH ("start_step_id");

-- CreateIndex
CREATE INDEX "FlowsStep_flow_id_idx" ON "flows"."FlowsStep" USING HASH ("flow_id");

-- CreateIndex
CREATE INDEX "FlowsStep_trigger_event_idx" ON "flows"."FlowsStep" USING HASH ("trigger_event");

-- CreateIndex
CREATE INDEX "FlowsStep_trigger_event_match_idx" ON "flows"."FlowsStep" USING GIN ("trigger_event_match");

-- CreateIndex
CREATE INDEX "FlowInstances_state_idx" ON "flows"."FlowInstances" USING GIN ("state");

-- CreateIndex
CREATE INDEX "FlowInstances_flow_id_idx" ON "flows"."FlowInstances" USING HASH ("flow_id");

-- CreateIndex
CREATE INDEX "FlowInstances_owner_id_idx" ON "flows"."FlowInstances" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "Edges_from_node_id_idx" ON "funnels"."Edges" USING HASH ("from_node_id");

-- CreateIndex
CREATE INDEX "Edges_to_node_id_idx" ON "funnels"."Edges" USING HASH ("to_node_id");

-- CreateIndex
CREATE INDEX "Funnels_owner_id_idx" ON "funnels"."Funnels" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "Funnels_project_id_idx" ON "funnels"."Funnels" USING HASH ("project_id");

-- CreateIndex
CREATE INDEX "Nodes_offer_id_idx" ON "funnels"."Nodes" USING HASH ("offer_id");

-- CreateIndex
CREATE INDEX "Nodes_funnel_id_idx" ON "funnels"."Nodes" USING HASH ("funnel_id");

-- CreateIndex
CREATE INDEX "Nodes_workflow_id_idx" ON "funnels"."Nodes" USING HASH ("workflow_id");

-- CreateIndex
CREATE INDEX "Nodes_page_id_idx" ON "funnels"."Nodes" USING HASH ("page_id");

-- CreateIndex
CREATE INDEX "EmailStream_owner_id_idx" ON "hermes"."EmailStream" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "EmailStream_postmark_id_idx" ON "hermes"."EmailStream" USING HASH ("postmark_id");

-- CreateIndex
CREATE INDEX "EmailSenderSignatures_owner_id_domain_idx" ON "hermes"."EmailSenderSignatures" ("owner_id", "domain");

-- CreateIndex
CREATE INDEX "Messages_owner_id_whatsapp_instance_allocation_id_idx" ON "hermes"."Messages" (
    "owner_id",
    "whatsapp_instance_allocation_id"
);

-- CreateIndex
CREATE INDEX "Messages_owner_id_email_sender_signature_id_idx" ON "hermes"."Messages" (
    "owner_id",
    "email_sender_signature_id"
);

-- CreateIndex
CREATE INDEX "Messages_owner_id_telegram_bot_id_idx" ON "hermes"."Messages" ("owner_id", "telegram_bot_id");

-- CreateIndex
CREATE INDEX "MessageContents_message_id_order_idx" ON "hermes"."MessageContents" ("message_id", "order");

-- CreateIndex
CREATE INDEX "MessageInstances_lead_id_idx" ON "hermes"."MessageInstances" USING HASH ("lead_id");

-- CreateIndex
CREATE INDEX "MessageInstances_message_id_lead_id_idx" ON "hermes"."MessageInstances" ("message_id", "lead_id");

-- CreateIndex
CREATE INDEX "MessageInstances_sent_at_idx" ON "hermes"."MessageInstances" ("sent_at");

-- CreateIndex
CREATE INDEX "MessageInstances_last_content_sent_id_idx" ON "hermes"."MessageInstances" USING HASH ("last_content_sent_id");

-- CreateIndex
CREATE INDEX "MessageInstances_channel_idx" ON "hermes"."MessageInstances" USING HASH ("channel");

-- CreateIndex
CREATE UNIQUE INDEX "TelegramBot_telegram_tid_owner_id_key" ON "hermes"."TelegramBot" ("telegram_tid", "owner_id");

-- CreateIndex
CREATE INDEX "WhatsAppInstances_instance_zid_idx" ON "hermes"."WhatsAppInstances" USING HASH ("instance_zid");

-- CreateIndex
CREATE INDEX "WhatsAppInstances_owner_id_idx" ON "hermes"."WhatsAppInstances" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "WhatsAppInstanceAllocations_phone_number_idx" ON "hermes"."WhatsAppInstanceAllocations" USING HASH ("phone_number");

-- CreateIndex
CREATE INDEX "WhatsAppInstanceAllocations_owner_id_idx" ON "hermes"."WhatsAppInstanceAllocations" USING HASH ("owner_id");

-- CreateIndex
CREATE UNIQUE INDEX "Gateways_name_external_id_key" ON "payments"."Gateways" ("name", "external_id");

-- CreateIndex
CREATE INDEX "GatewayHealths_gateway_id_idx" ON "payments"."GatewayHealths" USING HASH ("gateway_id");

-- CreateIndex
CREATE INDEX "GatewayRates_gateway_id_idx" ON "payments"."GatewayRates" USING HASH ("gateway_id");

-- CreateIndex
CREATE INDEX "Sellers_email_idx" ON "payments"."Sellers" USING HASH ("email");

-- CreateIndex
CREATE INDEX "GatewaySellers_external_id_idx" ON "payments"."GatewaySellers" USING HASH ("external_id");

-- CreateIndex
CREATE INDEX "GatewaySellers_seller_id_idx" ON "payments"."GatewaySellers" USING HASH ("seller_id");

-- CreateIndex
CREATE INDEX "GatewaySellers_gateway_id_idx" ON "payments"."GatewaySellers" USING HASH ("gateway_id");

-- CreateIndex
CREATE INDEX "GatewaySellerBankAccounts_external_id_idx" ON "payments"."GatewaySellerBankAccounts" USING HASH ("external_id");

-- CreateIndex
CREATE INDEX "GatewaySellerBankAccounts_gateway_id_idx" ON "payments"."GatewaySellerBankAccounts" USING HASH ("gateway_id");

-- CreateIndex
CREATE INDEX "GatewaySellerBankAccounts_seller_id_idx" ON "payments"."GatewaySellerBankAccounts" USING HASH ("seller_id");

-- CreateIndex
CREATE INDEX "Buyers_email_idx" ON "payments"."Buyers" USING HASH ("email");

-- CreateIndex
CREATE INDEX "Buyers_visitors_idx" ON "payments"."Buyers" USING GIN ("visitors");

-- CreateIndex
CREATE INDEX "GatewayBuyers_external_id_idx" ON "payments"."GatewayBuyers" USING HASH ("external_id");

-- CreateIndex
CREATE INDEX "GatewayBuyers_buyer_id_idx" ON "payments"."GatewayBuyers" USING HASH ("buyer_id");

-- CreateIndex
CREATE INDEX "GatewayBuyers_gateway_id_idx" ON "payments"."GatewayBuyers" USING HASH ("gateway_id");

-- CreateIndex
CREATE INDEX "GatewayBuyerCards_external_id_idx" ON "payments"."GatewayBuyerCards" USING HASH ("external_id");

-- CreateIndex
CREATE INDEX "GatewayBuyerCards_gateway_buyer_id_idx" ON "payments"."GatewayBuyerCards" USING HASH ("gateway_buyer_id");

-- CreateIndex
CREATE INDEX "Recurrences_offer_id_idx" ON "payments"."Recurrences" USING HASH ("offer_id");

-- CreateIndex
CREATE INDEX "Recurrences_seller_id_idx" ON "payments"."Recurrences" USING HASH ("seller_id");

-- CreateIndex
CREATE INDEX "GatewayRecurrences_external_id_idx" ON "payments"."GatewayRecurrences" USING HASH ("external_id");

-- CreateIndex
CREATE INDEX "GatewayRecurrences_recurrence_id_idx" ON "payments"."GatewayRecurrences" USING HASH ("recurrence_id");

-- CreateIndex
CREATE INDEX "GatewayRecurrences_gateway_id_idx" ON "payments"."GatewayRecurrences" USING HASH ("gateway_id");

-- CreateIndex
CREATE INDEX "Subscriptions_external_id_idx" ON "payments"."Subscriptions" USING HASH ("external_id");

-- CreateIndex
CREATE INDEX "Subscriptions_gateway_recurrence_id_idx" ON "payments"."Subscriptions" USING HASH ("gateway_recurrence_id");

-- CreateIndex
CREATE INDEX "Subscriptions_gateway_buyer_id_idx" ON "payments"."Subscriptions" USING HASH ("gateway_buyer_id");

-- CreateIndex
CREATE INDEX "Transactions_external_id_idx" ON "payments"."Transactions" USING HASH ("external_id");

-- CreateIndex
CREATE INDEX "Transactions_gateway_seller_id_idx" ON "payments"."Transactions" USING HASH ("gateway_seller_id");

-- CreateIndex
CREATE INDEX "Transactions_gateway_buyer_id_idx" ON "payments"."Transactions" USING HASH ("gateway_buyer_id");

-- CreateIndex
CREATE INDEX "Transactions_offer_id_idx" ON "payments"."Transactions" USING HASH ("offer_id");

-- CreateIndex
CREATE INDEX "Transactions_subscription_id_idx" ON "payments"."Transactions" USING HASH ("subscription_id");

-- CreateIndex
CREATE INDEX "TransactionHistories_transaction_id_idx" ON "payments"."TransactionHistories" USING HASH ("transaction_id");

-- CreateIndex
CREATE INDEX "Withdraws_external_id_idx" ON "payments"."Withdraws" USING HASH ("external_id");

-- CreateIndex
CREATE INDEX "Withdraws_gateway_seller_bank_account_id_idx" ON "payments"."Withdraws" USING HASH (
    "gateway_seller_bank_account_id"
);

-- CreateIndex
CREATE INDEX "CustomCheckouts_owner_id_idx" ON "payments"."CustomCheckouts" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "CustomCheckouts_page_id_idx" ON "payments"."CustomCheckouts" USING HASH ("page_id");

-- CreateIndex
CREATE INDEX "CoproductionSplits_transaction_id_idx" ON "payments"."CoproductionSplits" USING HASH ("transaction_id");

-- CreateIndex
CREATE INDEX "CoproductionSplits_gateway_seller_id_idx" ON "payments"."CoproductionSplits" USING HASH ("gateway_seller_id");

-- CreateIndex
CREATE INDEX "CoproductionSplits_subscription_id_idx" ON "payments"."CoproductionSplits" USING HASH ("subscription_id");

-- CreateIndex
CREATE INDEX "AffiliateSplits_gateway_seller_id_idx" ON "payments"."AffiliateSplits" USING HASH ("gateway_seller_id");

-- CreateIndex
CREATE INDEX "AffiliateSplits_transaction_id_idx" ON "payments"."AffiliateSplits" USING HASH ("transaction_id");

-- CreateIndex
CREATE INDEX "AffiliateSplits_subscription_id_idx" ON "payments"."AffiliateSplits" USING HASH ("subscription_id");

-- CreateIndex
CREATE INDEX "TransactionPosterioriSplits_transaction_id_idx" ON "payments"."TransactionPosterioriSplits" USING HASH ("transaction_id");

-- CreateIndex
CREATE INDEX "Trackings_page_id_created_at_idx" ON "payments"."Trackings" ("page_id", "created_at");

-- CreateIndex
CREATE INDEX "PlansSubscriptionChanges_owner_id_idx" ON "payments"."PlansSubscriptionChanges" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "Combos_primary_offer_id_idx" ON "products"."Combos" USING HASH ("primary_offer_id");

-- CreateIndex
CREATE INDEX "Combos_sub_offer_id_idx" ON "products"."Combos" USING HASH ("sub_offer_id");

-- CreateIndex
CREATE INDEX "Deliverables_owner_id_idx" ON "products"."Deliverables" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "Products_owner_id_idx" ON "products"."Products" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "Products_project_id_idx" ON "products"."Products" USING HASH ("project_id");

-- CreateIndex
CREATE INDEX "OffersSupportEmail_owner_id_idx" ON "products"."OffersSupportEmail" USING HASH ("owner_id");

-- CreateIndex
CREATE UNIQUE INDEX "OffersSupportEmail_email_owner_id_key" ON "products"."OffersSupportEmail" ("email", "owner_id");

-- CreateIndex
CREATE INDEX "Offers_moderator_id_idx" ON "products"."Offers" USING HASH ("moderator_id");

-- CreateIndex
CREATE INDEX "Offers_owner_id_idx" ON "products"."Offers" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "Offers_product_id_idx" ON "products"."Offers" USING HASH ("product_id");

-- CreateIndex
CREATE INDEX "Coproductions_owner_id_idx" ON "products"."Coproductions" USING HASH ("owner_id");

-- CreateIndex
CREATE INDEX "Coproductions_offer_id_idx" ON "products"."Coproductions" USING HASH ("offer_id");