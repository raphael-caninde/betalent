# Clickmax

Este **monorepo** contém todos os serviços, materiais de suporte e documentação técnica do projeto ClickMax.

Para informações sobre desenvolvimento, veja [`CONTRIBUTING.md`](https://github.com/Bilhon-Technologies/clickmax/blob/dev/CONTRIBUTING.md).

## Setup

Requisitos:

- Pnpm
- Node 20
- Docker

## Variáveis de Ambiente

Para rodar esse projeto, você vai precisar adicionar as seguintes variáveis de ambiente no seu .env

```
############ GLOBAL
# DEV & PROD
CLICKMAX_ENV=development
NPM_TOKEN=vVGB6YHIeBoIdT41YIUx+wlTvi+q8C/muq7dihZV2R6wrE5Ckef34lBHi+r57tPb
DOCKER_BUILD_APPS=true
DOCKER_USER_RESTART=true
CLICKMAX_ANALYTICS_TOKEN=123
CLICKMAX_API_APP_URL=http://127.0.0.0:3000
CLICKMAX_API_DYNAMODB_KEY=placeholder
CLICKMAX_API_DYNAMODB_SECRET=iKsvMMO9jrsJL16pEp206L3Z05jyQxzOdlklJ2eu
CLICKMAX_API_OWNER_ID="123"
CLICKMAX_API_DYNAMODB_REGION=us-east-1
NEXT_PUBLIC_ELEVIO_URL=https://ipa.elev.io/api
NEXT_PUBLIC_CLICKMAX_ACCOUNTS_URI=http://localhost:3008
NEXT_PUBLIC_CLICKMAX_CRM_URI=http://localhost:3007/ingest/ZQkCgyiyhC1w5YdIJ5dlYItH2ZkzkdOTudymD
NEXT_PUBLIC_CLICKMAX_PAGARME_TOKEN=pk_test_J48dJpEsZtkEQLlq
NEXT_PUBLIC_CLICKMAX_PRODUCTS_URI=https://products.clickmax.localhost
NEXT_PUBLIC_CLICKMAX_EDITOR_API_URL=https://api-page-builder.clickmax.localhost/api
############ API
# DEV & PROD
CLICKMAX_API_PORT=3000
CLICKMAX_API_HOST=localhost
CLICKMAX_API_COOKIE_NAME=AOANOQ9Oxt
CLICKMAX_API_COOKIE_SECRET=c1290eu2e02uec1j09ecc1290eu2e124
CLICKMAX_API_ELEVIO_SECRET=123
CLICKMAX_API_WEBHOOKS_URL=http://localhost:3006/api/
CLICKMAX_SUPPORT_LOGIN_SLACK_URL=http://localhost:3333
CLICKMAX_SUPPORT_USER_SLACK_URL=http://localhost:3333
CLICKMAX_ACTIVE_USER_SLACK_URL=http://localhost:3333
CLICKMAX_DELIVERABLES_URL=https://delivery.clickmax.localhost
CLICKMAX_EDITOR_API_URL=https://api-page-builder.clickmax.localhost/api
CLICKMAX_FUNNELS_API_URL=https://api-funnel-builder.clickmax.localhost
CLICKMAX_AFFILIATES_API_URL=https://affiliates.clickmax.localhost
CLICKMAX_PRODUCTS_API_URL=http://localhost:3009/api
CLICKMAX_PAYMENTS_API_URL=https://payments-api.clickmax.localhost/
CLICKMAX_APP_COOKIE_DOMAIN=localhost # optional
# Somente usado para atualizar o dbdocs
CLICKMAX_API_DBDOCS_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTEyMDksInRva2VuIjoiZjMzZWRkNTE3NzgxY2IxN2JkYTA5M2QzYzFmZDI1ZGQiLCJpYXQiOjE2ODM4MDkyMTN9._99UhNvsot-YugO--Nvh6bbEN5dl0317QduPkJhLLG0
############ LIB database
# DEV & PROD
CLICKMAX_LIB_DB_HOST=localhost
CLICKMAX_LIB_DB_USER=root
CLICKMAX_LIB_DB_PASSWORD=null
CLICKMAX_LIB_DB_PORT=5432
CLICKMAX_LIB_DB_DATABASE=clickmax
############ LIB entri
# DEV & PROD
CLICKMAX_LIB_ENTRI_URL=https://api.goentri.com/
CLICKMAX_LIB_ENTRI_SECRET=placeholder
CLICKMAX_LIB_ENTRI_APPLICATION_ID=clickmax
CLICKMAX_LIB_ENTRI_SSL_CNAME=domains.clickmax.io
CLICKMAX_LIB_ENTRI_APPLICATION_URL=pageserver.clickmax.io
############ LIB mail
# DEV & PROD
CLICKMAX_LIB_MAIL_FROM=no-reply@clickmax.io
CLICKMAX_LIB_MAIL_API_KEY=placeholder
############ LIB redis
# DEV & PROD
CLICKMAX_REDIS_URL=redis://127.0.0.1:6379
CLICKMAX_WORKERS_REDIS_URL=redis://127.0.0.1:6379
############ LIB storage
# DEV & PROD
CLICKMAX_LIB_S3_KEY=placeholder
CLICKMAX_LIB_S3_SECRET=placeholder
CLICKMAX_LIB_S3_REGION=us-east-1
CLICKMAX_LIB_S3_PROJECTS_DISTRIBUTION_ID=placeholder
CLICKMAX_LIB_S3_PROJECTS=projects
CLICKMAX_LIB_S3_AVATARS=avatars
############ LIB Tracker
CLICKMAX_LIB_TRACKER=
############ WEB Front
# DEV & PROD
CLICKMAX_FRONT_PORT=3002
CLICKMAX_FRONT_HOST=localhost
CLICKMAX_FRONT_LRUCACHE_SIZE=2000
CLICKMAX_FRONT_IP_STACK_URL=https://api.ipstack.com/
CLICKMAX_FRONT_IP_STACK_TOKEN=placeholder
############ WEB User
# DEV & PROD
CLICKMAX_WEB_PORT=3000
CLICKMAX_WEB_HOST=localhost
NEXT_PUBLIC_CLICKMAX_API_URI=http://localhost:3000/api
NEXT_PUBLIC_CLICKMAX_AFFILIATES_URI=https://affiliates.clickmax.localhost
NEXT_PUBLIC_CLICKMAX_EDITOR_URL=http://localhost:3001
NEXT_PUBLIC_CLICKMAX_EDITOR_V2_URL=http://localhost:3001
NEXT_PUBLIC_CLICKMAX_FUNNEL_BUILDER_URL=http://localhost:3001
NEXT_PUBLIC_ELEVIO_ID=
NEXT_PUBLIC_CLICKMAX_WORKFLOW_BUILDER_URL=https://flows.clickmax.localhost
NEXT_PUBLIC_CLICKMAX_WORKFLOW_URI=https://flows-api.clickmax.localhost
NEXT_PUBLIC_CLICKMAX_HERMES_URI=https://hermes.clickmax.localhost
############ WEB Webhooks
# DEV & PROD
CLICKMAX_WEBHOOKS_PORT=3006
CLICKMAX_WEBHOOKS_HOST=localhost
CLICKMAX_WEBHOOKS_TOKEN=abc123
CLICKMAX_WEBHOOKS_DB_HOST=localhost
CLICKMAX_WEBHOOKS_DB_USER=root
CLICKMAX_WEBHOOKS_DB_PASSWORD=null
CLICKMAX_WEBHOOKS_DB_PORT=5432
CLICKMAX_WEBHOOKS_DB_DATABASE=clickmax_webhooks
CLICKMAX_WEBHOOKS_API_URL=http://localhost:3006/
############ WRK
# DEV & PROD
CLICKMAX_WORKERS_EDITOR_URL=http://localhost:3001
CLICKMAX_WORKERS_APP_URL=http://localhost:3000
CLICKMAX_WORKERS_SLACK_URL=http://localhost:3333
CLICKMAX_WORKERS_SELLER_CLUB_API=placeholder
CLICKMAX_WORKERS_SELLER_CLUB_USER_ID=placeholder
CLICKMAX_WORKERS_SELLER_CLUB_TOKEN=placeholder
CLICKMAX_WORKERS_SSL_IP=placeholder
CLICKMAX_WORKERS_SSL_CNAME=placeholder
############ CRM
# DEV & PROD
CLICKMAX_CRM_HOST=localhost
CLICKMAX_CRM_PORT=3007
CLICKMAX_CRM_DB_HOST=localhost
CLICKMAX_CRM_DB_USER=root
CLICKMAX_CRM_DB_PASSWORD=null
CLICKMAX_CRM_DB_PORT=5432
CLICKMAX_CRM_DB_DATABASE=clickmax_crm
CLICKMAX_CRM_DB_SSL=false
CLICKMAX_CRM_API_URL=http://localhost:3007/
CLICKMAX_POSTMARK_ACCOUNT_TOKEN=placeholder
CLICKMAX_POSTMARK_TRANSACTIONAL_SERVER_TOKEN=placeholder
CLICKMAX_POSTMARK_VALID_DOMAINS=clickmax.io
############ Accounts
# DEV & PROD
CLICKMAX_ACCOUNTS_HOST=localhost
CLICKMAX_ACCOUNTS_PORT=3008
CLICKMAX_ACCOUNTS_API_URL=http://localhost:3008/api
CLICKMAX_ACCOUNTS_URI=http://localhost:3008
CLICKMAX_ACCOUNTS_TOKEN=abc123
CLICKMAX_INTERNAL_SECRET=6242ad03fad3413097e5f078b9927332c0cf190d4d0b46bc87144a6d284ac946
############ Products
# DEV & PROD
CLICKMAX_PRODUCTS_DB_HOST=localhost
CLICKMAX_PRODUCTS_DB_USER=postgres
CLICKMAX_PRODUCTS_DB_PASSWORD=postgres
CLICKMAX_PRODUCTS_DB_PORT=15432
CLICKMAX_PRODUCTS_DB_DATABASE=clickmax_products
############ Funnel Builder
CLICKMAX_FUNNELS_DB_HOST=localhost
CLICKMAX_FUNNELS_DB_USER=postgres
CLICKMAX_FUNNELS_DB_PASSWORD=postgres
CLICKMAX_FUNNELS_DB_PORT=15432
CLICKMAX_FUNNELS_DB_DATABASE=clickmax_funnels
############ IGaming
CLICKMAX_IGAMING_API_URL=https://api-igaming.clickmax.localhost
NEXT_PUBLIC_CLICKMAX_IGAMING_URI=https://api-igaming.clickmax.localhost
############ Hermes
CLICKMAX_HERMES_API_URL=https://hermes.clickmax.localhost
############ Members
CLICKMAX_CLIENT_ID=clickmax
CLICKMAX_CLIENT_SECRET=wWLyJPcSL6kgaEBCMTpjU6pb79jav2dj
KEYCLOAK_BASE_URL=https://keycloak.clickmax.dev
KEYCLOAK_REALM=local

```

## Rodando localmente

Clone o projeto

```bash
  git clone https://github.com/Bilhon-Technologies/clickmax.git
```

Entre no diretório do projeto

```bash
  cd clickmax
```

Instale as dependências

```bash
  pnpm install
```

Rode o script

```bash
  ./dev.sh
```

Acesse o app

```bash
  https://app.clickmax.localhost
```

Utilize as credenciais

```
Email: template@clickmax.io
Senha: 123456aB!

```

## Services

Os seguintes pacotes acomodam serviços individuais:

<table>
<thead>
<th>

**Path**

</th>
<th>

**Package**

</th>
<th>

**Description**

</th>
</thead>
<tbody>

<tr>
<td valign="top">

**`/api`**

</td>
<td>

**`@clickmax/api`**

</td>
<td>API service</td>
</tr>

<tr>
<td valign="top">

**`/web/accounts`**

</td>
<td>

**`accounts`**

</td>
<td>Accounts service</td>
</tr>

<tr>
<td valign="top">

**`/web/analytics`**

</td>
<td>

**`analytics`**

</td>
<td>Analytics service</td>
</tr>

<tr>
<td valign="top">

**`/web/checkout`**

</td>
<td>

**`checkout`**

</td>
<td>Checkout web interface</td>
</tr>

<tr>
<td valign="top">

**`/web/crm`**

</td>
<td>

**`crm`**

</td>
<td>CRM service</td>
</tr>

<tr>
<td valign="top">

**`/web/front`**

</td>
<td>

**`front`**

</td>
<td>Page service</td>
</tr>

<tr>
<td valign="top">

**`/web/metrics`**

</td>
<td>

**`metrics`**

</td>
<td>Metrics service</td>
</tr>

<tr>
<td valign="top">

**`/web/services`**

</td>
<td>

**`services`**

</td>
<td>Internal services</td>
</tr>

<tr>
<td valign="top">

**`/web/user`**

</td>
<td>

**`@clickmax/user`**

</td>
<td>Public web interface</td>
</tr>

<tr>
<td valign="top">

**`/web/webhooks`**

</td>
<td>

**`webhooks`**

</td>
<td>Public webhooks</td>
</tr>

</tbody>
</table>

## Libraries

Os seguintes pacotes acomodam bibliotecas:

<table>
<thead>
<th>

**Path**

</th>
<th>

**Service**

</th>
<th>

**Description**

</th>
</thead>
<tbody>

<tr>
<td valign="top">

**`/lib/config`**

</td>
<td>

**`@clickmax/config`**

</td>
<td>Configuration items</td>
</tr>

<tr>
<td valign="top">

**`/lib/environment`**

</td>
<td>

**`@clickmax/environment`**

</td>
<td>Loads and validates environment variables</td>
</tr>

<tr>
<td valign="top">

**`/lib/tracker`**

</td>
<td>

**`@clickmax/tracker`**

</td>
<td>Tracking plugin</td>
</tr>

</tbody>
</table>

## Libraries

As seguintes variáveis de ambiente são usadas:

<table>
<thead>
<th>

**Variable**

</th>
<th>

**Files**

</th>
</thead>
<tbody>

<tr>
<td valign="top">

**`CLICKMAX_ENV`**

</td>
<td>

**`api/index.js`**

**`api/schema.js`**

**`api/services/domain.js`**

**`api/services/project.js`**

**`api/test/funnels.spec.js`**

**`web/accounts/index.js`**

**`web/analytics/index.js`**

**`web/checkout/app/(checkout)/layout.js`**

**`web/crm/index.js`**

**`web/front/index.js`**

**`web/metrics/ingest.js`**

**`web/user/index.js`**

**`web/user/app/[locale]/layout.js`**

**`web/webhooks/index.js`**

**`lib/environment/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_API_PORT`**

</td>
<td>

**`api/standalone.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_API_COOKIE_NAME`**

</td>
<td>

**`api/index.js`**

**`web/user/api/client.js`**

**`web/user/core/frontend.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_API_COOKIE_SECRET`**

</td>
<td>

**`api/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_API_WEBHOOKS_URL`**

</td>
<td>

**`api/services/webhook.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_API_ELEVIO_SECRET`**

</td>
<td>

**`api/services/user.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_API_ANALYTICS_URL`**

</td>
<td>

**`api/services/analytics.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_API_DYNAMODB_KEY`**

</td>
<td>

**`api/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_API_DYNAMODB_SECRET`**

</td>
<td>

**`api/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_API_DYNAMODB_REGION`**

</td>
<td>

**`api/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_API_APP_URL`**

</td>
<td>

**`api/services/funnel.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_LIB_DB_HOST`**

</td>
<td>

**`api/index.js`**

**`api/ley.config.cjs`**

**`web/front/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_LIB_DB_USER`**

</td>
<td>

**`api/index.js`**

**`api/ley.config.cjs`**

**`web/front/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_LIB_DB_PASSWORD`**

</td>
<td>

**`api/index.js`**

**`api/ley.config.cjs`**

**`web/front/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_LIB_DB_PORT`**

</td>
<td>

**`api/index.js`**

**`api/ley.config.cjs`**

**`web/front/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_LIB_DB_DATABASE`**

</td>
<td>

**`api/index.js`**

**`api/ley.config.cjs`**

**`api/schema.js`**

**`web/front/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_LIB_ENTRI_URL`**

</td>
<td>

**`api/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_LIB_ENTRI_SECRET`**

</td>
<td>

**`api/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_LIB_ENTRI_APPLICATION_ID`**

</td>
<td>

**`api/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_LIB_ENTRI_SSL_CNAME`**

</td>
<td>

**`api/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_LIB_ENTRI_APPLICATION_URL`**

</td>
<td>

**`api/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_REDIS_URL`**

</td>
<td>

**`api/index.js`**

**`web/accounts/index.js`**

**`web/front/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_LIB_TRACKER`**

</td>
<td>

**`api/services/analytics.js`**

**`lib/tracker/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_WEBHOOKS_TOKEN`**

</td>
<td>

**`api/services/migration.js`**

**`api/services/newsletter.js`**

**`api/services/webhook.js`**

**`web/webhooks/authorize.js`**

**`web/webhooks/test/incoming.test.js`**

**`web/webhooks/test/outgoing.test.js`**

**`web/webhooks/test/webhook.test.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_SUPPORT_LOGIN_SLACK_URL`**

</td>
<td>

**`api/services/admin.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_SUPPORT_USER_SLACK_URL`**

</td>
<td>

**`api/services/admin.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_ACTIVE_USER_SLACK_URL`**

</td>
<td>

**`api/services/user.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_ANALYTICS_TOKEN`**

</td>
<td>

**`api/services/analytics.js`**

**`web/analytics/authorize.js`**

**`web/analytics/test/query.test.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_CRM_API_URL`**

</td>
<td>

**`api/services/crm.js`**

**`web/accounts/services/checkout.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_CRM_TOKEN`**

</td>
<td>

**`api/services/crm.js`**

**`web/accounts/services/checkout.js`**

**`web/crm/authorize.js`**

**`web/crm/test/200.test.js`**

**`web/crm/test/deals.test.js`**

**`web/crm/test/leads.test.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_ACCOUNTS_TOKEN`**

</td>
<td>

**`api/services/card.js`**

**`api/services/order.js`**

**`api/services/plan.js`**

**`api/utils/cacheUserAccess.js`**

**`web/accounts/authorize.js`**

**`web/accounts/test/200.test.js`**

**`web/accounts/test/access.test.js`**

**`web/accounts/test/cards.test.js`**

**`web/accounts/test/orders.test.js`**

**`web/accounts/test/plans.test.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_ACCOUNTS_API_URL`**

</td>
<td>

**`api/services/card.js`**

**`api/services/order.js`**

**`api/services/plan.js`**

**`api/utils/cacheUserAccess.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_API_DYNAMODB_TABLE_PRINTS`**

</td>
<td>

**`api/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_API_DYNAMODB_ENDPOINT`**

</td>
<td>

**`api/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_APP_COOKIE_DOMAIN`**

</td>
<td>

**`api/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_SERVICES_CREATE_USER_TOKEN`**

</td>
<td>

**`web/accounts/services/checkout.js`**

**`web/services/ingest/newUser.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_SERVICES_API_URL`**

</td>
<td>

**`web/accounts/services/checkout.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_ACCOUNTS_HOST`**

</td>
<td>

**`web/accounts/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_ACCOUNTS_PORT`**

</td>
<td>

**`web/accounts/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_ACCOUNTS_DB_HOST`**

</td>
<td>

**`web/accounts/index.js`**

**`web/accounts/ley.config.cjs`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_ACCOUNTS_DB_USER`**

</td>
<td>

**`web/accounts/index.js`**

**`web/accounts/ley.config.cjs`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_ACCOUNTS_DB_PASSWORD`**

</td>
<td>

**`web/accounts/index.js`**

**`web/accounts/ley.config.cjs`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_ACCOUNTS_DB_PORT`**

</td>
<td>

**`web/accounts/index.js`**

**`web/accounts/ley.config.cjs`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_ACCOUNTS_DB_DATABASE`**

</td>
<td>

**`web/accounts/index.js`**

**`web/accounts/ley.config.cjs`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_ANALYTICS_PORT`**

</td>
<td>

**`web/analytics/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_ANALYTICS_REDIS_URL`**

</td>
<td>

**`web/analytics/index.js`**

**`web/front/index.js`**

**`web/metrics/server.js`**

</td>
</tr>

<tr>
<td valign="top">

**`NEXT_PUBLIC_CLICKMAX_CRM_URI`**

</td>
<td>

**`web/checkout/api/api.js`**

</td>
</tr>

<tr>
<td valign="top">

**`NEXT_PUBLIC_CLICKMAX_ACCOUNTS_URI`**

</td>
<td>

**`web/checkout/api/api.js`**

</td>
</tr>

<tr>
<td valign="top">

**`NEXT_PUBLIC_CLICKMAX_PAGARME_TOKEN`**

</td>
<td>

**`web/checkout/api/checkout.js`**

**`web/user/api/checkout.js`**

**`web/user/.next/server/chunks/4245.js`**

**`web/user/.next/server/chunks/8490.js`**

**`web/user/.next/server/chunks/9558.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_CRM_HOST`**

</td>
<td>

**`web/crm/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_CRM_PORT`**

</td>
<td>

**`web/crm/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_CRM_DB_HOST`**

</td>
<td>

**`web/crm/index.js`**

**`web/crm/ley.config.cjs`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_CRM_DB_USER`**

</td>
<td>

**`web/crm/index.js`**

**`web/crm/ley.config.cjs`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_CRM_DB_PASSWORD`**

</td>
<td>

**`web/crm/index.js`**

**`web/crm/ley.config.cjs`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_CRM_DB_PORT`**

</td>
<td>

**`web/crm/index.js`**

**`web/crm/ley.config.cjs`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_CRM_DB_DATABASE`**

</td>
<td>

**`web/crm/index.js`**

**`web/crm/ley.config.cjs`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_FRONT_PORT`**

</td>
<td>

**`web/front/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_FRONT_HOST`**

</td>
<td>

**`web/front/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_FRONT_IP_STACK_URL`**

</td>
<td>

**`web/front/formatUrlConfigs.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_FRONT_IP_STACK_TOKEN`**

</td>
<td>

**`web/front/formatUrlConfigs.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_HERMES_API_URL`**

</td>
<td>

**`wrk/email/api.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_ANALYTICS_REDIS_NAMESPACE`**

</td>
<td>

**`web/front/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_METRICS_PORT`**

</td>
<td>

**`web/metrics/server.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_METRICS_HOST`**

</td>
<td>

**`web/metrics/server.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_METRICS_DB_HOST`**

</td>
<td>

**`web/metrics/ley.config.cjs`**

**`web/metrics/server.js`**

**`web/metrics/test.config.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_METRICS_DB_USER`**

</td>
<td>

**`web/metrics/ley.config.cjs`**

**`web/metrics/server.js`**

**`web/metrics/test.config.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_METRICS_DB_PASSWORD`**

</td>
<td>

**`web/metrics/ley.config.cjs`**

**`web/metrics/server.js`**

**`web/metrics/test.config.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_METRICS_DB_PORT`**

</td>
<td>

**`web/metrics/ley.config.cjs`**

**`web/metrics/server.js`**

**`web/metrics/test.config.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_METRICS_DB_DATABASE`**

</td>
<td>

**`web/metrics/ley.config.cjs`**

**`web/metrics/server.js`**

**`web/metrics/test.config.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_WORKERS_REDIS_URL`**

</td>
<td>

**`web/services/server.js`**

**`web/webhooks/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_SERVICES_PORT`**

</td>
<td>

**`web/services/server.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_SERVICES_HOST`**

</td>
<td>

**`web/services/server.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_WEB_PORT`**

</td>
<td>

**`web/user/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_WEB_HOST`**

</td>
<td>

**`web/user/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`NEXT_PUBLIC_CLICKMAX_API_URI`**

</td>
<td>

**`web/user/api/client.js`**

</td>
</tr>

<tr>
<td valign="top">

**`NEXT_PUBLIC_CLICKMAX_EDITOR_URL`**

</td>
<td>

**`web/user/app/[locale]/(app)/projects/[projectSlug]/pages/[pageSlug]/editor/page.js`**

</td>
</tr>

<tr>
<td valign="top">

**`NEXT_PUBLIC_ELEVIO_ID`**

</td>
<td>

**`web/user/api/elevio.js`**

**`web/user/components/molecules/ElevioHandler/index.jsx`**

</td>
</tr>

<tr>
<td valign="top">

**`NEXT_PUBLIC_ELEVIO_URL`**

</td>
<td>

**`web/user/api/elevio.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_WEBHOOKS_PORT`**

</td>
<td>

**`web/webhooks/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_WEBHOOKS_HOST`**

</td>
<td>

**`web/webhooks/index.js`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_WEBHOOKS_DB_HOST`**

</td>
<td>

**`web/webhooks/index.js`**

**`web/webhooks/ley.config.cjs`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_WEBHOOKS_DB_USER`**

</td>
<td>

**`web/webhooks/index.js`**

**`web/webhooks/ley.config.cjs`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_WEBHOOKS_DB_PASSWORD`**

</td>
<td>

**`web/webhooks/index.js`**

**`web/webhooks/ley.config.cjs`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_WEBHOOKS_DB_PORT`**

</td>
<td>

**`web/webhooks/index.js`**

**`web/webhooks/ley.config.cjs`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_WEBHOOKS_DB_DATABASE`**

</td>
<td>

**`web/webhooks/index.js`**

**`web/webhooks/ley.config.cjs`**

</td>
</tr>

<tr>
<td valign="top">

**`CLICKMAX_WEBHOOKS_API_URL`**

</td>
<td>

**`web/webhooks/services/webhook.js`**

</td>
</tr>

</tbody>
</table>
