#!/bin/bash
pnpm install
docker compose --env-file ./ops/dev/.env.docker up -d $@
docker exec -it encontrin-api rm pnpm-lock.yaml
docker exec -it encontrin-api pnpm install
docker restart encontrin-api
docker exec -it encontrin-database psql -U postgres -c "CREATE DATABASE encontrin"
docker exec -it encontrin-database psql -U postgres -c "CREATE DATABASE encontrin_test"
pnpm db:migrate