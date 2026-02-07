import type {
  DomainFiltersResponse,
  DomainResponse,
  DomainsListResponse,
} from '@/services/domains/domains-contracts'
import { platformHttpClient } from '@/shared/api/http-client'
import { queryParams } from '@/utils/query-params'

export type DomainListPayload = {
  page?: number
  perPage?: number
  column?: string
  order?: string
  projectId?: string
  origin?: string
  status?: string
}

export const domainRepository = {
  listAll: async ({
    page = 1,
    perPage = 10,
    column,
    order,
    projectId,
    origin,
    status,
  }: DomainListPayload) => {
    try {
      const queryParamsObj = {
        page,
        perPage,
        column,
        order,
        projectId,
        origin,
        status,
      }

      const response = await platformHttpClient.get<DomainsListResponse>(
        `/domains?${queryParams(queryParamsObj)}`,
      )

      return response.data
    } catch (_error) {
      throw {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  filters: async () => {
    const { data } = await platformHttpClient.get<DomainFiltersResponse>('/domains/filters')
    return data
  },
  create: async (payload: { name: string; projectId?: string }) => {
    try {
      const response = await platformHttpClient.post('/domains', payload)

      return response
    } catch (_error) {
      throw {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  resellerClubSubdomain: async (payload: { name: string }) => {
    try {
      const response = await platformHttpClient.post('/domains/resellersubdomain', payload)

      return response
    } catch (_error) {
      throw {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  getEntriData: async (payload: { subdomain: string; project?: string }) => {
    try {
      const response = await platformHttpClient.post('/domains/entri', payload)

      return response
    } catch (_error) {
      throw {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  show: async ({ domainId }: { domainId: string }) => {
    const { data } = await platformHttpClient.get<DomainResponse>(`/domains/${domainId}`)
    return data.domain
  },
  testConnection: async ({ domainId }: { domainId: string }) => {
    try {
      const response = await platformHttpClient.post(`/domains/${domainId}/connect`)

      return response
    } catch (_error) {
      throw {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  editDomain: async ({
    domainId,
    ...payload
  }: {
    domainId: string
    options?: object
    pageId?: string | null
    projectId?: string | null
  }) => {
    try {
      const response = await platformHttpClient.put(`/domains/${domainId}`, payload)

      return response
    } catch (_error) {
      throw {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },

  verifyName: async (payload: {
    domainId: string
    slug: string
    originalSlug?: string
    originalDomainId?: string
  }) => {
    try {
      const response = await platformHttpClient.post('/validate/slug', payload)

      return response.data as {
        ok: true
      }
    } catch (_error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },

  deleteDomain: async ({ domainId }: { domainId: string }) => {
    try {
      const response = await platformHttpClient.delete(`/domains/${domainId}/exclude`)

      return response
    } catch (_error) {
      throw {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
}
