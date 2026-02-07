import { platformHttpClient } from '@/shared/api/http-client'
import type { Page } from '../model/page-contracts.js'
import type {
  ListFilteredTemplateParams,
  ListFilteredTemplateResponse,
} from '../model/template-contracts.js'

export interface CreatePagePayload {
  projectSlug: string
  name: string
  slug: string
  type: string
  domainId: string
  templateId?: string
  description?: string | null
  funnelId?: string
}

export interface ReplacePagePayload {
  name: string
  /**
   * new page slug
   */
  slug: string
  templateId?: string
  description?: string | null
  projectSlug: string
  pageId: string
  /**
   * current page slug
   */
  pageSlug: string
}

export const pageRepository = {
  listTemplates: async ({ isTemplate }: { isTemplate?: boolean }) => {
    const { data } = await platformHttpClient.get<{ data: Array<Page> }>('/pages/templates', {
      params: {
        page: 1,
        perPage: 1000,
        ...(isTemplate && { isTemplate }),
      },
    })
    return data.data
  },
  listFilteredTemplates: async ({
    page = 1,
    perPage = 10,
    order = 'DESC',
    column = 'created_at',
    packName = '',
    isMainPackPage = false,
    type = [],
    category = [],
    tags = [],
    isTemplate = false,
    search,
  }: ListFilteredTemplateParams) => {
    const {
      data: { data, meta },
    } = await platformHttpClient.get<ListFilteredTemplateResponse>('/pages/templates', {
      params: {
        page,
        perPage,
        order,
        column,
        ...(packName && { packName }),
        ...(isMainPackPage && { isMainPackPage: true }),
        ...(type.length && { type: type.join(',') }),
        ...(category.length && { category: category.join(',') }),
        ...(tags.length && { tags: tags.join(',') }),
        ...(isTemplate && { isTemplate }),
        ...(search && { search }),
      },
    })

    return { data, meta }
  },
  replace: async ({ projectSlug, pageSlug, ...payload }: ReplacePagePayload) => {
    const { data } = await platformHttpClient.post<{ page: Page }>(
      `/projects/${projectSlug}/pages/${pageSlug}/template`,
      payload,
    )
    return data.page
  },
  create: async ({ projectSlug, ...payload }: CreatePagePayload) => {
    const { data } = await platformHttpClient.post<{ page: Page }>(
      `/projects/${projectSlug}/pages`,
      payload,
    )
    return data.page
  },
  getDetails: async (pageId: string) => {
    const { data } = await platformHttpClient.get<{ page: Page }>(`/pages/${pageId}`)
    return data.page
  },
}
