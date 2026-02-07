#!/bin/bash
set -e
clickhouse client -n <<-EOSQL
CREATE TABLE PageViews (owner_id UUID, project_id UUID, domain_id UUID, page_id UUID, visitor_id String, created_at DateTime) ENGINE = MergeTree() ORDER BY (created_at);
EOSQL

clickhouse client -n <<-EOSQL
CREATE TABLE CloakerAccess (owner_id UUID, project_id UUID, domain_id UUID, cloaker_id UUID, visitor_id String, allowed Bool, created_at DateTime) ENGINE = MergeTree() ORDER BY (created_at);
EOSQL
