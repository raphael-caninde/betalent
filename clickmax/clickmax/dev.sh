#!/bin/bash

mkdir -p ./.docker_data/node_modules
mkdir -p ./.docker_data/api/node_modules
mkdir -p ./.docker_data/ext/editor/node_modules
mkdir -p ./.docker_data/web/accounts/node_modules
mkdir -p ./.docker_data/web/events/node_modules
mkdir -p ./.docker_data/web/front/node_modules
mkdir -p ./.docker_data/web/user/node_modules
mkdir -p ./.docker_data/web/user/.next
mkdir -p ./.docker_data/web/user/build
mkdir -p ./.docker_data/web/webhooks/node_modules
mkdir -p ./.docker_data/wrk/node_modules
mkdir -p ./.docker_data/lib/environment/node_modules
mkdir -p ./.docker_data/lib/tracker/node_modules

if [[ "$1" == "--start" ]]; then
  docker compose --env-file .env --env-file ./ops/dev/.env.docker up -d
elif [[ "$1" == "--logs" ]]; then
  docker compose --env-file .env --env-file ./ops/dev/.env.docker logs -f
elif [[ "$1" == "--build" ]]; then
  docker compose --env-file .env --env-file ./ops/dev/.env.docker up --build
elif [[ "$1" == "--stop" ]]; then
  docker compose --env-file .env --env-file ./ops/dev/.env.docker down --remove-orphans
elif [[ "$1" == "--restart" ]]; then
  docker compose --env-file .env --env-file ./ops/dev/.env.docker restart
else
  echo "Usage: $0 [--start|--logs|--stop|--restart|--build]"
fi
