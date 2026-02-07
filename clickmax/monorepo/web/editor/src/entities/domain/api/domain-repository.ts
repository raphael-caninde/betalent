import { platformHttpClientV2 } from '@/shared/api/http-client'
import type { Domain } from '../model/domain-contracts'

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
    const { data } = await platformHttpClientV2.get<{ domains: Array<Domain> }>(
      `/filters/project/${params.projectSlug}/domains`,
    )
    return data.domains
  },

  validateSlug: async (payload: ValidateSlugParams) => {
    const { data } = await platformHttpClientV2.post<{ ok: boolean }>('/validate/slug', payload)
    return data.ok
  },
}
