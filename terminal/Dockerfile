# syntax=docker/dockerfile:1.4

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

# Copia todo a pasta para o build
COPY . /build

# Instala usando apenas o cache do pnpm e ignora scripts
RUN --mount=type=secret,id=secrets,target=.env \
  --mount=type=cache,id=pnpm,target=/pnpm/store \
  pnpm install --frozen-lockfile

# Faz o build em cascata
ENV NODE_OPTIONS=--max-old-space-size=4096
RUN --mount=type=secret,id=secrets,target=.env \
  --mount=type=cache,id=nuxt,target=.nuxt \
  pnpm build

#
#
#
#
#
# Imagem final que roda o projeto
#
FROM base AS server

ARG PORT

# Seta o diretório de trabalho
WORKDIR /prod

# Copia apenas o build final do projeto
COPY --from=build /build/.output .

# Copia database do build para a imagem 
COPY --from=build /build/server/database ./server/database

RUN apk add curl

# Instala o package manager
RUN corepack prepare

EXPOSE ${PORT:-80}

# Runs the project
CMD ["node", "server/index.mjs"]