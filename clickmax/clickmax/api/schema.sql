CREATE TABLE migrations (
		id integer primary key,
		name varchar(255) NOT NULL,
		created_at timestamp NOT NULL
	);
CREATE TABLE IF NOT EXISTS "Users" (
      "id" VARCHAR PRIMARY KEY,
      "first_name" VARCHAR NOT NULL,
      "last_name" VARCHAR NOT NULL,
      "email" VARCHAR UNIQUE NOT NULL,
      "password" VARCHAR NOT NULL,
      "active" BOOLEAN NOT NULL DEFAULT true,
      "token" VARCHAR,
      "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    , "image_url" VARCHAR, "code" JSONB, "template" BOOLEAN NOT NULL DEFAULT false, "phone" VARCHAR, "imported" BOOLEAN, "invited" BOOLEAN);
CREATE TABLE IF NOT EXISTS "UserSessions" (
      "id" VARCHAR PRIMARY KEY,
      "user_id" VARCHAR REFERENCES "Users"("id"),
      "ip_address" VARCHAR,
      "user_agent" VARCHAR,
      "login_at" TIMESTAMP
    );
CREATE TABLE IF NOT EXISTS "UserKeys" (
      "id" VARCHAR PRIMARY KEY,
      "user_id" VARCHAR REFERENCES "Users"("id"),
      "type" VARCHAR,
      "key" VARCHAR NOT NULL,
      "value" VARCHAR NOT NULL,
      "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
CREATE TABLE IF NOT EXISTS "Domains" (
      "id" VARCHAR PRIMARY KEY,
      "owner_id" VARCHAR REFERENCES "Users"("id"),
      "name" VARCHAR NOT NULL,
      "status" VARCHAR NOT NULL,
      "origin" VARCHAR NOT NULL,
      "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    , "cf_subdomain_id" VARCHAR, "project_id" VARCHAR REFERENCES "Projects"("id"), "options" JSONB);
CREATE TABLE IF NOT EXISTS "Projects" (
      "id" VARCHAR PRIMARY KEY,
      "owner_id" VARCHAR REFERENCES "Users"("id"),
      "name" VARCHAR NOT NULL,
      "slug" VARCHAR UNIQUE NOT NULL,
      "active" BOOLEAN NOT NULL DEFAULT true,
      "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    , "image_icon_url" VARCHAR, "image_cover_url" VARCHAR, "deleted_at" TIMESTAMP, "configs" JSONB);
CREATE TABLE IF NOT EXISTS "Funnels" (
      "id" VARCHAR PRIMARY KEY,
      "project_id" VARCHAR REFERENCES "Projects"("id"),
      "domain_id" VARCHAR REFERENCES "Domains"("id"),
      "original_id" VARCHAR REFERENCES "Funnels"("id"),
      "name" VARCHAR NOT NULL,
      "path" VARCHAR NOT NULL,
      "test_mode" BOOLEAN NOT NULL DEFAULT FALSE,
      "active" BOOLEAN NOT NULL DEFAULT true,
      "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    , "start_node_id" VARCHAR REFERENCES "FunnelNodes"("id"), "template" BOOLEAN NOT NULL DEFAULT false, "deleted_at" TIMESTAMP);
CREATE TABLE IF NOT EXISTS "FunnelShares" (
      "id" VARCHAR PRIMARY KEY,
      "funnel_id" VARCHAR REFERENCES "Funnels"("id"),
      "owner_id" VARCHAR REFERENCES "Users"("id"),
      "hash" VARCHAR NOT NULL,
      "total_views" INT NOT NULL DEFAULT 0,
      "expire_at" TIMESTAMP,
      "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
CREATE TABLE IF NOT EXISTS "Pages" (
      "id" VARCHAR PRIMARY KEY,
      "project_id" VARCHAR REFERENCES "Projects"("id"),
      "domain_id" VARCHAR REFERENCES "Domains"("id"),
      "name" VARCHAR NOT NULL,
      "slug" VARCHAR NOT NULL,
      "type" VARCHAR NOT NULL,
      "body" VARCHAR,
      "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    , "description" VARCHAR, "main_css" VARCHAR, "section_css" VARCHAR, "template" BOOLEAN NOT NULL DEFAULT false, "seo_name" VARCHAR, "seo_description" VARCHAR, "image_url" VARCHAR, "deleted_at" TIMESTAMP, "configs" JSONB, "editor_version" VARCHAR);
CREATE TABLE IF NOT EXISTS "Cloakers" (
      "id" VARCHAR PRIMARY KEY,
      "project_id" VARCHAR REFERENCES "Projects"("id"),
      "domain_id" VARCHAR REFERENCES "Domains"("id"),
      "name" VARCHAR NOT NULL,
      "route" VARCHAR,
      "active" BOOLEAN NOT NULL DEFAULT true,
      "filters" JSONB,
      "neutral_page_type" VARCHAR,
      "neutral_page_url" VARCHAR,
      "neutral_page_id" VARCHAR REFERENCES "Pages"("id"),
      "ad_page_type" VARCHAR,
      "ad_page_url" VARCHAR,
      "ad_page_id" VARCHAR REFERENCES "Pages"("id"),
      "options" JSONB,
      "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    , "deleted_at" TIMESTAMP);
CREATE TABLE IF NOT EXISTS "CloakerTraffics" (
      "id" VARCHAR PRIMARY KEY,
      "cloaker_id" VARCHAR REFERENCES "Cloakers"("id"),
      "status" VARCHAR,
      "reason" VARCHAR,
      "country" VARCHAR,
      "provider" VARCHAR,
      "user_agent" VARCHAR,
      "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
CREATE TABLE IF NOT EXISTS "FunnelNodes" (
      "id" VARCHAR PRIMARY KEY,
      "funnel_id" VARCHAR REFERENCES "Funnels"("id"),
      "type" VARCHAR NOT NULL,
      "page_id" VARCHAR REFERENCES "Pages"("id"),
      "end" BOOLEAN NOT NULL DEFAULT false,
      "total_views" INT NOT NULL DEFAULT 0,
      "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
CREATE TABLE IF NOT EXISTS "FunnelEdges" (
      "id" VARCHAR PRIMARY KEY,
      "from_node_id" VARCHAR REFERENCES "FunnelNodes"("id"),
      "to_node_id" VARCHAR REFERENCES "FunnelNodes"("id"),
      "type" VARCHAR,
      "configs" JSONB,
      "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
CREATE TABLE IF NOT EXISTS "FunnelSessions" (
      "id" VARCHAR PRIMARY KEY,
      "funnel_id" VARCHAR REFERENCES "Funnels"("id"),
      "hash" VARCHAR,
      "session_id" VARCHAR,
      "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
CREATE TABLE IF NOT EXISTS "FunnelPageViews" (
      "id" VARCHAR PRIMARY KEY,
      "session_id" VARCHAR REFERENCES "FunnelSessions"("id"),
      "edge_id" VARCHAR REFERENCES "FunnelEdges"("id"),
      "metadata" JSONB,
      "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
CREATE TABLE IF NOT EXISTS "Leads" (
      "id" VARCHAR PRIMARY KEY,
      "full_name" VARCHAR,
      "email" VARCHAR,
      "telephone" VARCHAR,
      "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    , "page_id" VARCHAR REFERENCES "Pages"("id"), "configs" JSONB);
CREATE TABLE IF NOT EXISTS "LeadInfos" (
      "id" VARCHAR PRIMARY KEY,
      "lead_id" VARCHAR REFERENCES "Leads"("id"),
      "key" VARCHAR,
      "value" VARCHAR
    );
CREATE TABLE IF NOT EXISTS "Sales" (
      "id" VARCHAR PRIMARY KEY,
      "funnel_id" VARCHAR REFERENCES "Funnels"("id"),
      "lead_id" VARCHAR REFERENCES "Leads"("id"),
      "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
CREATE TABLE IF NOT EXISTS "PageBuilds" (
      "id" VARCHAR PRIMARY KEY,
      "page_id" VARCHAR REFERENCES "Pages"("id"),
      "html" TEXT NOT NULL,
      "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
CREATE TABLE IF NOT EXISTS "Acceptances" (
      "id" VARCHAR PRIMARY KEY,
      "owner_id" VARCHAR REFERENCES "Users"("id"),
      "url" VARCHAR,
      "type" VARCHAR,
      "accepted" BOOLEAN,
      "metadata" JSONB,
      "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
CREATE TABLE IF NOT EXISTS "UserInfos" (
        "id" VARCHAR PRIMARY KEY,
        "owner_id" VARCHAR REFERENCES "Users"("id"),
        "cpf" VARCHAR,
        "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
