#!/bin/bash

if [ -z "$1" ]; then
  echo "Uso: $0 <email>"
  exit 1
fi

EMAIL=$1
SCRIPT_DIR=$(dirname "$0")
ENV_FILE="$SCRIPT_DIR/../.env"

if [ ! -f "$ENV_FILE" ]; then
  touch "$ENV_FILE"
fi

if grep -q "^SEED_USER_EMAIL=" "$ENV_FILE"; then
  sed -i "s/^SEED_USER_EMAIL=.*/SEED_USER_EMAIL=$EMAIL/" "$ENV_FILE"
else
  echo "SEED_USER_EMAIL=$EMAIL" >> "$ENV_FILE"
fi

export $(grep -v '^#' "$ENV_FILE" | xargs)
