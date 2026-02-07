#!/usr/bin/env bash

# Usage: build-docker @clickmax/payments-api 3005
PACKAGE=$1
PORT=$2
IMAGE="${PACKAGE#*/}"

DOTENV_KEY=$(pnpm --reporter=silent denv keys local)

docker build \
  --file ./infra/Dockerfile \
  --build-arg="PACKAGE=$PACKAGE" \
  --network=host \
  -t $IMAGE \
  .

docker run \
  -e DOTENV_KEY="$DOTENV_KEY" \
  -e CMM_SENTRY_DISABLE=true \
  -v ./.env.vault:/env/.env.vault \
  -p $PORT:$PORT \
  --network=host \
  -it $IMAGE