#!/bin/bash

if [[ -z $DOTENV_KEY ]]
then
  echo "DOTENV_KEY não foi definida"
  echo "Faça um \"export DOTENV_KEY=valor\""
  echo "Após isso, execute o comando \"./.devcontainer/postStartCommand.sh\""
else
  TEMP_ENV_FILE=$(mktemp)
  cat ./ops/dev/.env.docker .env > "$TEMP_ENV_FILE"
  pnpm install
  pnpm env:sync
  docker compose --env-file "$TEMP_ENV_FILE" up -d $@
  docker exec -it psyche-api rm pnpm-lock.yaml
  docker exec -it psyche-api pnpm install
  docker restart psyche-api
  docker exec -it psyche-database psql -U postgres -c "CREATE DATABASE turing"
  docker exec -it psyche-database psql -U postgres -c "CREATE DATABASE turing_test"
  pnpm db:migrate
  # Executa seed de produção para popular permissions, groups e permissionGroups
  # docker exec -it psyche-api pnpm db:seed:prod
  # ATENÇÃO: o seed de desenvolvimento (db:seed:dev) depende destas tabelas já populadas
  docker exec -it psyche-api pnpm db:seed:dev
fi
