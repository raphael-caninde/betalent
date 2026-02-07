<h1 align="center">Clickmax Monorepo</h1>

## Índice

- [Índice](#índice)
- [Visão Geral](#visão-geral)
- [Guia Rápido](#guia-rápido)
- [Desenvolvimento dos FrontEnds](#desenvolvimento-dos-frontends)
- [Migração do Setup Antigo Local](#migração-do-setup-antigo-local)
  - [Migrar bancos fora do `monorepo`](#migrar-bancos-fora-do-monorepo)
- [Abrir uma Pull Request](#abrir-uma-pull-request)
  - [Nome da Branch](#nome-da-branch)
  - [Nome do Pull Request](#nome-do-pull-request)
- [Baixar o `.env`](#baixar-o-env)
- [Serviços dependentes](#serviços-dependentes)
  - [Lista de Serviços](#lista-de-serviços)
  - [Start/Stop](#startstop)
  - [Logs](#logs)

<br />

## Visão Geral

Este monorepo utiliza `pnpm` para gerenciar dependências e ferramentas como `dotenv.org` para variáveis de ambiente e bancos de dados Docker para desenvolvimento.

<br />

## Guia Rápido

Execute os seguintes comandos para configurar o ambiente local:

```sh
# Instalar as dependências
pnpm install

# Baixar o .env (é necessário login no dotenv.org)
pnpm denv pull

# Iniciar os serviços dependentes
pnpm dep-up

# Compilar o projeto
pnpm build

# Migrar o banco de dados
pnpm -r db-deploy

# Rodar servidores e aplicações
pnpm dev
```

<br />

## Desenvolvimento dos FrontEnds

Se você estiver focado apenas no desenvolvimento do frontend e tiver recursos suficientes para rodar o backend localmente, siga estas etapas para utilizar os backends em modo de produção (que consomem menos recursos):

```sh
# Inicie os serviços dependentes
pnpm dep-up

# Faça o build completo da aplicação
pnpm build

# Inicie os backends em modo de produção
pnpm start-back

# Em outro terminal, inicie os frontends em modo de desenvolvimento
pnpm dev-web
```

Se sua máquina não tiver recursos suficientes para rodar todos os backends localmente, existe uma alternativa menos confiável — mas que pode funcionar — utilizando nossas APIs de staging:

```sh
# Desligue os serviços dependentes para economizar recursos
pnpm dep-down

# Inicie apenas o proxy reverso (Caddy)
pnpm dep-up caddy

# Inicie os frontends em modo de desenvolvimento
pnpm dev-web
```

<br />

## Migração do Setup Antigo Local

Para acomodar o monorepo durante a transição em que ainda utilizamos o repositório do `clickmax`, acabei de mesclar um PR que remove o CRM do monorepo e atualiza a forma como o projeto deve ser executado. Abaixo está um mini-tutorial com os passos atualizados:

1. Dê `git pull` tanto no monorepo quanto no repositório do `clickmax`.
2. Execute `pnpm install` nos dois repositórios para garantir que todas as dependências estejam atualizadas.
3. No repositório do `clickmax`, pare todos os serviços com o comando:

   ```sh
   ./dev.sh --stop
   ```

4. No monorepo, limpe os registros de serviços com:

   ```sh
   pnpm dep-down -v
   ```

5. Siga o [guia rápido do monorepo](#guia-rápido) para configurar o ambiente.
6. Por fim, inicie apenas os serviços legados com:

   ```sh
   ./dev.sh --start
   ```

### Migrar bancos fora do `monorepo`

Ao rodar migrações em monorepos ainda fora deste repositório, é preciso que a env `DOTENV_ROOT` aponte para a pasta onde está o `.env`. Por exemplo, no caso do payments, é preciso rodar a migração assim:

```sh
DOTENV_ROOT=$(realpath ../..) pnpm migrate
```

pois o script de migrate está em `apps/api` e o `.env` no root.

<br />

## Abrir uma Pull Request

Antes de abrir uma pull request, siga estas diretrizes:

### Nome da Branch

O nome da branch deve ser prefixado com seu nome de usuário do GitHub:

✅ `arthurfiorette/fix-button-color`  
❌ `fix-button-color`  
❌ `arthur/fix` _(Meu usuário no GitHub é `arthurfiorette`)_

### Nome do Pull Request

O título do pull request deve terminar com o ID da issue correspondente no Linear.

**Exemplo:** Para a URL `https://linear.app/bilhontech/issue/CXD-13/ajustes-de-controle-de-devs-no-monorepo`, o ID é `CXD-13`.

✅ `Ajusta a cor do botão CXD-13`  
❌ `Ajusta a cor do botão`  
❌ `(CXD-13) Ajusta a cor do botão` _(O ID deve estar no final)_

<br />

## Baixar o `.env`

Usamos o [dotenv.org](https://vault.dotenv.org/ui/ui1/project/J5C621/env-vault) para armazenar variáveis de ambiente.

```sh
# Fazer login no dotenv.org
pnpm denv login

# Baixar o .env
pnpm denv pull
```

Se você tiver acesso à variável de ambiente `DOTENV_KEY`, pode utilizar a seguinte abordagem:

```sh
# Listar as chaves disponíveis (necessário login)
pnpm denv keys

# Armazenar a chave em uma variável de ambiente (ideal para CI/CD)
export DOTENV_KEY='dotenv://...'

# Baixar o .env sem precisar logar
pnpm --reporter=silent denv decrypt $DOTENV_KEY > .env
```

<br />

## Serviços dependentes

> Antes de prosseguir, certifique-se de ter baixado o `.env`.

### Lista de Serviços

- Postgres
- Redis
- Clickhouse
- Caddy
- S3Mock

### Start/Stop

```sh
# Iniciar
pnpm dep-up

# Parar
pnpm dep-down

# Parar e APAGAR TODOS OS DADOS
pnpm dep-down -v
```

### Logs

```sh
# Exibir logs
pnpm dep-logs

# Acompanhar logs em tempo real
pnpm dep-logs -f
```

<br />
