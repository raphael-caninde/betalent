#!/usr/bin/env bash
set -euo pipefail

# Containers fixos
POSTGRES_CONTAINER=clickmax-postgres
CLICKHOUSE_CONTAINER=clickmax-clickhouse
# Porta TCP nativo (default 9000)
CLICKMAX_CLICKHOUSE_TCP_PORT=${CLICKMAX_CLICKHOUSE_TCP_PORT:-9000}

# ---- Função pra extrair só as CLICKMAX_DB_* do .env ----
load_env_vars() {
  local env_file=".env"
  [ -f "$env_file" ] || { echo ".env não encontrado"; exit 1; }

  local keys="CLICKMAX_DB_HOST|CLICKMAX_DB_PORT|CLICKMAX_DB_USER|CLICKMAX_DB_PASSWORD|CLICKMAX_DB_DATABASE|CLICKMAX_CLICKHOUSE_USER|CLICKMAX_CLICKHOUSE_PASSWORD"
  while IFS='=' read -r raw_key raw_val; do
    [[ "$raw_key" =~ ^\ *# ]] && continue
    [[ -z "$raw_key" ]] && continue

    local key="$(echo "$raw_key" | xargs)"
    local val="$(echo "$raw_val" | xargs)"
    if [[ "$key" =~ ^($keys)$ ]]; then
      val="${val%\"}"; val="${val#\"}"
      export "$key=$val"
    fi
  done < "$env_file"
}

usage() {
  cat <<EOF
Uso: $0 --psql|--click|--prepare-only [caminho/para/dump]
  --psql         Restaura Postgres (plain ou custom dump)
  --click        Restaura ClickHouse (.sql ou .native)
  --prepare-only Executa apenas a preparação do ClickHouse (migrations)
  path           (opcional) arquivo dump (não necessário para --prepare-only)
EOF
  exit 1
}

load_env_vars

if [ $# -lt 1 ] || [[ ! "$1" =~ ^--(psql|click|prepare-only)$ ]]; then
  usage
fi
MODE="$1"; shift

# Para --prepare-only, não precisa de arquivo dump
if [ "$MODE" != "--prepare-only" ]; then
  if [ $# -ge 1 ]; then
    DUMP_FILE="$1"
  else
    read -rp "Caminho do arquivo dump: " DUMP_FILE
  fi
  [ -f "$DUMP_FILE" ] || { echo "Arquivo '$DUMP_FILE' não existe"; exit 1; }
fi

prepare_clickhouse() {
  local mig_host="libs/clickhouse/db/migration.sh"
  [ -f "$mig_host" ] || { echo "Migration '$mig_host' não encontrado"; exit 1; }
  local mig_abs
  mig_abs="$(realpath "$mig_host")"

  echo "👉 Copiando migrations..."
  docker cp "$mig_abs" "$CLICKHOUSE_CONTAINER":/tmp/migration.sh

  echo "👉 Executando migrations como root..."
  docker exec --user root "$CLICKHOUSE_CONTAINER" bash /tmp/migration.sh

  echo "👉 Removendo migration.sh como root..."
  docker exec --user root "$CLICKHOUSE_CONTAINER" rm /tmp/migration.sh
}

restore_click() {
  echo "🔄 Preparando ClickHouse no container '$CLICKHOUSE_CONTAINER'..."

  local tcp_port="${CLICKMAX_CLICKHOUSE_TCP_PORT:-9000}"
  local flags=(--host=localhost --port=$tcp_port --database=default)
  [ -n "${CLICKMAX_CLICKHOUSE_USER:-}" ]    && flags+=(--user=${CLICKMAX_CLICKHOUSE_USER})
  [ -n "${CLICKMAX_CLICKHOUSE_PASSWORD:-}" ] && flags+=(--password=${CLICKMAX_CLICKHOUSE_PASSWORD})

  if [[ "${DUMP_FILE##*.}" == "native" ]]; then
    local table="$(basename "$DUMP_FILE" .native)"
    echo "👉 Dump .native detectado, inserindo em '$table' via FORMAT Native..."
    docker exec -i "$CLICKHOUSE_CONTAINER" \
      clickhouse-client "${flags[@]}" \
      --query="INSERT INTO $table FORMAT Native" \
      < "$DUMP_FILE"
  else
    echo "👉 SQL dump detectado, importando arquivo..."
    docker exec -i "$CLICKHOUSE_CONTAINER" \
      clickhouse-client "${flags[@]}" \
      < "$DUMP_FILE"
  fi

  echo "✅ ClickHouse pronto em $CLICKMAX_DB_DATABASE"
}

case "$MODE" in
  --psql)  restore_psql ;;
  --click) restore_click ;;
  --prepare-only) 
    echo "🔄 Executando apenas preparação do ClickHouse..."
    prepare_clickhouse
    echo "✅ Preparação do ClickHouse concluída"
    ;;
esac
