import type {
  AnalyticsFunnelRequest,
  AnalyticsFunnelResponse,
  CreateFunnelRequest,
  CreateFunnelResponse,
  DeleteFunnelRequest,
  DuplicateFunnelRequest,
  EditFunnelRequest,
  EditFunnelResponse,
  ListFunnelRequest,
  ListFunnelResponse,
  ShowFunnelRequest,
  ShowFunnelResponse,
} from '@/services/funnels/funnels-contract'
import type {
  ListTemplateFunnelsResponse,
  ShowTemplateFunnelRequest,
  ShowTemplateFunnelResponse,
} from '@/services/funnels/funnels-template-contract'
import { platformHttpClient } from '@/shared/api/http-client'
import { queryParams } from '@/utils/query-params'

export const funnelsRepository = {
  listAll: async ({
    projectSlug,
    page = 1,
    perPage = 10,
    column,
    order,
    type,
    name,
  }: ListFunnelRequest) => {
    const queryParamsObj = {
      page,
      perPage,
      column,
      order,
      type,
      name,
    }

    const response = await platformHttpClient.get<ListFunnelResponse>(
      `/projects/${projectSlug}/funnels?${queryParams(queryParamsObj)}`,
    )

    return response?.data
  },

  analyticsAll: async ({ projectSlug }: AnalyticsFunnelRequest) => {
    const response = await platformHttpClient.get<AnalyticsFunnelResponse>(
      `/analytics/pages/funnels?projectSlug=${projectSlug}`,
    )

    return response?.data
  },

  show: async ({ projectSlug, funnelSlug }: ShowFunnelRequest) => {
    const response = await platformHttpClient.get<ShowFunnelResponse>(
      `/projects/${projectSlug}/funnels/${funnelSlug}`,
    )

    return response?.data?.funnel
  },

  showTemplate: async ({ funnelSlug }: ShowTemplateFunnelRequest) => {
    const response = await platformHttpClient.get<ShowTemplateFunnelResponse>(
      `/funnels/${funnelSlug}`,
    )

    return response?.data?.funnel
  },

  createWithTemplate: async ({ projectSlug, data }: CreateFunnelRequest) => {
    const response = await platformHttpClient.post<CreateFunnelResponse>(
      `/projects/${projectSlug}/funnels/template`,
      data,
    )

    return response?.data?.funnel
  },

  batchUpdateDomainsOnFunnels: async ({
    domainId,
    projectId,
  }: {
    domainId: string
    projectId: string
  }) => {
    const response = await platformHttpClient.put<{
      success: boolean
    }>(`/projects/${projectId}/batch-update-domains-on-funnels`, {
      domainId,
    })

    return response?.data
  },

  create: async ({ projectSlug, data }: CreateFunnelRequest) => {
    const response = await platformHttpClient.post<CreateFunnelResponse>(
      `/projects/${projectSlug}/funnels`,
      data,
    )

    return response?.data?.funnel
  },

  edit: async ({ projectSlug, funnelSlug, data }: EditFunnelRequest) => {
    const response = await platformHttpClient.put<EditFunnelResponse>(
      `/projects/${projectSlug}/funnels/${funnelSlug}`,
      data,
    )

    return response?.data?.data
  },

  listTemplates: async ({ page, perPage, type }: Omit<ListFunnelRequest, 'projectSlug'>) => {
    const queryParamsObj = {
      page,
      perPage,
      type,
    }

    const response = await platformHttpClient.get<ListTemplateFunnelsResponse>(
      `/funnels/templates?${queryParams(queryParamsObj)}`,
    )

    return response?.data?.data
  },

  verifyToken: async (token: string) => {
    const response = await platformHttpClient.get<{
      funnelName: string
      funnelOwner: string
      logged: boolean
    }>(`/funnels/claim/${token}`)

    return response.data
  },

  import: async ({
    token,
    domainId,
    projectId,
  }: {
    token: string
    domainId?: string
    projectId: string
  }) => {
    const response = await platformHttpClient.put<{
      funnel?: {
        path: string
      }
    }>(`/funnels/claim/${token}`, {
      domainId,
      projectId,
    })

    return response.data
  },

  share: async ({ projectSlug, funnelSlug }: { projectSlug: string; funnelSlug: string }) => {
    const response = await platformHttpClient.post(
      `/projects/${projectSlug}/funnels/${funnelSlug}/share`,
    )

    return response
  },

  sendEmails: async ({
    projectSlug,
    funnelSlug,
    data,
  }: {
    projectSlug: string
    funnelSlug: string
    data: {
      emails: string[]
    }
  }) => {
    const response = await platformHttpClient.post(
      `/projects/${projectSlug}/funnels/${funnelSlug}/send`,
      data,
    )

    return response
  },

  delete: async ({ projectSlug, funnelSlug }: DeleteFunnelRequest) => {
    const response = await platformHttpClient.delete(
      `/projects/${projectSlug}/funnels/${funnelSlug}`,
    )

    return response
  },

  duplicate: async ({ projectSlug, funnel }: DuplicateFunnelRequest) => {
    const response = await platformHttpClient.post(`/projects/${projectSlug}/funnels/template`, {
      ...funnel,
      type: undefined,
      templateId: funnel.id,
    })

    return response
  },
}
