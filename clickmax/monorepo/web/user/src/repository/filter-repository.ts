import type {
  FiltersDomainResponse,
  FiltersPagesResponse,
  GetPacksRequest,
  GetPacksResponse,
} from '@/services/filters/filters-contract'
import { platformHttpClient } from '@/shared/api/http-client'

export const filterRepository = {
  pages: async ({ projectSlug }: { projectSlug: string }) => {
    const response = await platformHttpClient.get<FiltersPagesResponse>(
      `/filters/projects/${projectSlug}/pages`,
    )

    return response.data.pages
  },

  domains: async ({ projectSlug }: { projectSlug: string }) => {
    const response = await platformHttpClient.get<FiltersDomainResponse>(
      `/filters/project/${projectSlug}/domains`,
    )

    return response.data.domains
  },

  packs: async ({ projectSlug }: GetPacksRequest) => {
    const response = await platformHttpClient.get<GetPacksResponse>(
      `/projects/${projectSlug}/packs`,
    )

    return response.data
  },
}
