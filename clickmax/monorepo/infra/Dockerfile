#
#
#
#
#
# Imagem base para o build
#
FROM node:22-alpine AS base

# Atualiza o apt-get e instala o build-essential
RUN apk update --no-cache && apk upgrade --no-cache && apk add bash openssl --no-cache

# Habilita o pnpm
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

# Define o cache do turbo repo
ENV TURBO_CACHE_DIR="/turbo"
ENV TURBO_TEAM="pipeline"

RUN corepack enable && corepack enable pnpm && corepack use pnpm@9.15.9

#
#
#
#
#
# Imagem que copia os arquivos necessários para o build
#
FROM base AS build

WORKDIR /build

# Copia apenas o pnpm-lock.yaml
COPY pnpm-lock.yaml ./pnpm-lock.yaml

# Coloca as dependências no pnpm store
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm fetch

# Copia todo a pasta para o build
COPY . /build

# Instala usando apenas o cache do pnpm
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --offline --frozen-lockfile

# Valida que o PACKAGE foi provido
ARG PACKAGE
RUN test -n "$PACKAGE" || (echo "PACKAGE not set" && false)

# Faz o build em cascata
RUN --mount=type=secret,id=dotenv_key,env=DOTENV_KEY --mount=type=cache,id=turbo,target=/turbo pnpm build --ui stream --filter "${PACKAGE}..."

# Exporta apenas o projeto que precisamos para uma pasta limpa
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm -F ${PACKAGE} deploy --prod /prod/${PACKAGE}

#
#
#
#
#
# Imagem final que roda o projeto
#
FROM base AS server

# Seta o diretório de trabalho
WORKDIR /prod

# Valida que o PACKAGE foi provido
ARG PACKAGE
RUN test -n "$PACKAGE" || (echo "PACKAGE not set" && false)

# Copia apenas o build final do projeto
COPY --from=build /prod/${PACKAGE} .

# Instala o package manager
RUN corepack prepare

# Seta o lugar esperado das variáveis de ambiente
ENV DOTENV_ROOT=/env

# Runs the project
CMD ["pnpm", "start"]
