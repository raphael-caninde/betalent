export type ErrorIntegration = {
  error: boolean
  code?: string
  field?: string
  reason: string
  value: string
}

export type IntegrationsListAllRequest = {
  page: number
  perPage: number
  column?: ''
  order?: ''
  projectId?: ''
  origin?: ''
  status?: ''
  type?: ''
  platform?: ''
}

export type IntegrationsListAllResponse = {
  meta: {
    countItens: number
    countPages: number
    perPage: number
  }
  data: {
    webhooks: Array<{
      id: string
      name: string
      type: string
      platform: string
      active: boolean
      created_at: string
      url: string
      requestCount: number
    }>
    totalWebhooks: number
    activeWebhooks: number
    inactiveWebhooks: number
  }
}

export type IntegrationsShowRequest = {
  page: number
  perPage: number
  integrationId: string
  type?: string
  column?: string
  order?: string
  status?: string
}

export type IntegrationsShowResponse = {
  meta: {
    countItens: number
    countPages: number
    perPage: number
  }
  data: {
    name: string
    records: Array<{
      id: string
      date: string
      status: string
      body?: {
        [key: string]: string
      }
      headers?: {
        [key: string]: string
      }
    }>
    all: number
    completed: number
    processing: number
    failed: number
    delayed: number
  }
}

export type IntegrationsCreateRequest = {
  type: string
  name?: string
  active?: string
  platform?: string
  token?: string
  url?: string
  trigger?: string
  apiTokens?: {
    clientId?: string
    clientSecret?: string
    token?: string
    secret?: string
    alias?: string
    receiveLeads?: string
    apiKey?: string
    empresaUuid?: string
    bearerToken?: string
    headerValue?: string
    headerKey?: string
  }
  configs?: {
    activeCampaign?: {
      listId?: string
    }
    clickmax?: {
      funnelId?: string
    }
  }
}

export type IntegrationsCreateResponse = ErrorIntegration & {
  ok: boolean
}

export type IntegrationsTestRequest = {
  name?: string
  active?: boolean
  url?: string
  platform?: string
  trigger?: string
  event?: string
}

export type IntegrationsTestResponse = ErrorIntegration & {
  ok: boolean
}

export type IntegrationsCompanyInfoProdRequest = {
  token: string
}

export type IntegrationsCompanyInfoProdResponse = ErrorIntegration & {
  data: Array<{
    id: string
    name: string
    nome_fantasia: string
    value: string
    uuid: string
  }>
}

export type IntegrationsRetrieveAllListsActiveCampaignProdRequest = {
  apiKey: string
  apiUrl: string
}

export type IntegrationsRetrieveAllListsActiveCampaignProdResponse = ErrorIntegration & {
  data: {
    lists: Array<{
      id: string
      name: string
    }>
  }
}

export type IntegrationsRetrieveFunnelsProdResponse = ErrorIntegration & {
  data: Array<{
    id: string
    name: string
  }>
}

export type IntegrationsEditRequest = {
  integrationId: string
  name?: string
  description?: string
  domainId?: string
  slug?: string
  projectSlug?: string
  type: string
  active: boolean
}

export type IntegrationsEditResponse = ErrorIntegration & {
  ok: boolean
}

export type IntegrationsDeleteRequest = {
  integrationId: string
  type: string
}

export type IntegrationsDeleteResponse = ErrorIntegration & {
  ok: boolean
}

export type IntegrationsViewWebhooksFiltersRequest = {
  integrationId: string
  type: string
}

export type IntegrationsViewWebhooksFiltersResponse = {
  data: {
    status: Array<{
      key: 'COMPLETED' | 'DELAYED' | 'PROCESSING' | 'FAILED'
      count: number
    }>
  }
}
