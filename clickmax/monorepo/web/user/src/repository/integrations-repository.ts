import type {
  IntegrationsCompanyInfoProdRequest,
  IntegrationsCompanyInfoProdResponse,
  IntegrationsCreateRequest,
  IntegrationsCreateResponse,
  IntegrationsDeleteRequest,
  IntegrationsDeleteResponse,
  IntegrationsEditRequest,
  IntegrationsEditResponse,
  IntegrationsListAllRequest,
  IntegrationsListAllResponse,
  IntegrationsRetrieveAllListsActiveCampaignProdRequest,
  IntegrationsRetrieveAllListsActiveCampaignProdResponse,
  IntegrationsRetrieveFunnelsProdResponse,
  IntegrationsShowRequest,
  IntegrationsShowResponse,
  IntegrationsTestRequest,
  IntegrationsTestResponse,
  IntegrationsViewWebhooksFiltersRequest,
  IntegrationsViewWebhooksFiltersResponse,
} from '@/services/integrations/integrations-contract'
import { platformHttpClient } from '@/shared/api/http-client'
import { queryParams } from '@/utils/query-params'

export const integrationsRepository = {
  listAll: async ({
    page = 1,
    perPage = 10,
    column,
    order,
    type,
    platform,
    status,
  }: IntegrationsListAllRequest) => {
    const queryParamsObj = {
      page,
      perPage,
      column,
      order,
      type,
      platform,
      status,
    }

    const response = await platformHttpClient.get<IntegrationsListAllResponse>(
      `/webhooks?${queryParams(queryParamsObj)}`,
    )

    return response.data
  },

  show: async ({
    integrationId,
    type,
    page = 1,
    perPage = 10,
    column,
    order,
    status,
  }: IntegrationsShowRequest) => {
    const queryParamsObj = {
      type,
      page,
      perPage,
      column,
      order,
      status,
    }

    const response = await platformHttpClient.get<IntegrationsShowResponse>(
      `/webhooks/${integrationId}?${queryParams(queryParamsObj)}`,
    )

    return response.data
  },

  create: async (payload: IntegrationsCreateRequest) => {
    const response = await platformHttpClient.post<IntegrationsCreateResponse>('/webhooks', payload)

    const data = response.data

    if (data.ok) {
      return data
    }

    if (data.code === 'PLAN_EXCEEDED') {
      return {
        error: true,
        code: data.code,
        reason: data.reason,
        value: data.value,
      }
    }

    return {
      error: true,
      code: 'INTERNAL_ERROR',
      field: '',
    }
  },

  integrationTest: async (payload: IntegrationsTestRequest) => {
    const response = await platformHttpClient.post<IntegrationsTestResponse>(
      '/webhooks/integrations-test',
      payload,
    )

    const data = response.data

    if (data.ok) {
      return { ok: true }
    }

    return {
      error: true,
      code: 'INTERNAL_ERROR',
      field: '',
    }
  },

  companiesInfoprodutor: async (payload: IntegrationsCompanyInfoProdRequest) => {
    const response = await platformHttpClient.post<IntegrationsCompanyInfoProdResponse>(
      '/webhooks/companies-infoprodutor',
      payload,
    )

    const data = response.data
    return data
  },

  retriveAllListsToActiveCampaign: async (
    payload: IntegrationsRetrieveAllListsActiveCampaignProdRequest,
  ) => {
    const response =
      await platformHttpClient.post<IntegrationsRetrieveAllListsActiveCampaignProdResponse>(
        '/webhooks/all-lists-active-campaign',
        payload,
      )

    const data = response.data
    return data
  },

  retrieveFunnels: async () => {
    const response =
      await platformHttpClient.get<IntegrationsRetrieveFunnelsProdResponse>('/funnels')

    const data = response.data
    return data
  },

  edit: async ({ integrationId, ...payload }: IntegrationsEditRequest) => {
    try {
      const response = await platformHttpClient.put<IntegrationsEditResponse>(
        `/webhooks/${integrationId}`,
        payload,
      )

      const data = response.data

      if (!data.ok) {
        return { ok: false }
      }

      return data
    } catch (_error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },

  delete: async ({ integrationId, type }: IntegrationsDeleteRequest) => {
    try {
      const response = await platformHttpClient.delete<IntegrationsDeleteResponse>(
        `/webhooks/${integrationId}`,
        {
          data: {
            type,
          },
        },
      )

      const data = response.data

      if (!data) {
        return { ok: false }
      }

      return { ok: true }
    } catch (_error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },

  getWebhooksFilters: async () => {
    try {
      const response = await platformHttpClient.get('/webhooks/filters')

      const data = response.data
      if (data.ok) {
        return data as unknown
      }

      return {}
    } catch (_error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },

  getViewWebhooksFilters: async ({
    integrationId,
    type,
  }: IntegrationsViewWebhooksFiltersRequest) => {
    const response = await platformHttpClient.get<IntegrationsViewWebhooksFiltersResponse>(
      `/webhooks/${integrationId}/filters?type=${type}`,
    )

    return response?.data?.data
  },
}
