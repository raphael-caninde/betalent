#!/bin/bash

set -e
set -u

PGHOST=host.docker.internal
PGUSER=postgres
PGPASSWORD=postgres
PGPORT=15432

function create_user_and_database() {
  local database=$(echo $1 | tr ',' ' ' | awk  '{print $1}')
  echo "  Creating database '$database'"
  psql -v ON_ERROR_STOP=1 -h host.docker.internal <<-EOSQL
  SELECT 'CREATE DATABASE $database' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = '$database')\gexec
EOSQL
}

psql -v ON_ERROR_STOP=1 -h host.docker.internal <<-EOSQL
  alter system set debug_pretty_print = 'on';
  alter system set log_line_prefix = '%m [%d] ';
EOSQL

if [ -n "$POSTGRES_MULTIPLE_DATABASES" ]; then
  for db in $(echo $POSTGRES_MULTIPLE_DATABASES | tr ',' ' '); do
    create_user_and_database $db
  done
  echo "Multiple databases created"
fi
