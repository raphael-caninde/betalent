import { platformHttpClient } from '@/shared/api/http-client'
import type { Domain } from '../model/domain-contracts.js'

export interface ListDomainsParams {
  projectSlug: string
}

export interface ValidateSlugParams {
  domainId: string
  originalDomainId: string
  slug: string
  originalSlug: string
}

export const domainRepository = {
  list: async (params: ListDomainsParams) => {
    const { data } = await platformHttpClient.get<{ domains: Array<Domain> }>(
      `/filters/project/${params.projectSlug}/domains`,
    )
    return data.domains
  },

  validateSlug: async (payload: ValidateSlugParams) => {
    const { data } = await platformHttpClient.post<{ ok: boolean }>('/validate/slug', payload)
    return data.ok
  },
}
