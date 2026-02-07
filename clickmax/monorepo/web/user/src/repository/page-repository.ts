import type { z } from 'zod'
import type PageSchema from '@/schemas/page'
import type { ListOnlyTemplatesResponse, PageResponse } from '@/services/pages/pages-contracts'
import type { ListTemplatesV2Payload } from '@/services/pages/use-page-querys'
import { platformHttpClient } from '@/shared/api/http-client'

export const pageRepository = {
  show: async ({ pageId }: { pageId: string }) => {
    const { data } = await platformHttpClient.get<PageResponse>(`/pages/${pageId}`)
    return data.page
  },
  create: async (payload: z.infer<typeof PageSchema.create>) => {
    try {
      const response = await platformHttpClient.post<PageResponse>(
        `/projects/${payload.slug}/pages`,
        payload,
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
  listOnlyTemplates: async ({ projectId }: { projectId?: string }) => {
    const queryParams = new URLSearchParams({
      page: '1',
      perPage: '1000',
      isTemplate: 'false',
      ...(projectId && { projectId }),
    })

    const response = await platformHttpClient.get<ListOnlyTemplatesResponse>(
      `/pages/templates?${queryParams.toString()}`,
    )
    return response.data
  },
  listTemplatesV2: async ({
    page = 1,
    perPage = 10,
    order = 'DESC',
    column = 'created_at',
    packName = '',
    isMainPackPage = false,
    isTemplate = false,
    type = [],
    category = [],
    tags = [],
    projectId,
  }: ListTemplatesV2Payload) => {
    const queryParams = new URLSearchParams({
      page: page.toString(),
      perPage: perPage.toString(),
      order,
      column,
      ...(packName && { packName }),
      ...(isMainPackPage && { isMainPackPage: 'true' }),
      ...(isTemplate && { isTemplate: 'true' }),
      ...(type.length && { type: type.join(',') }),
      ...(category.length && { category: category.join(',') }),
      ...(tags.length && { tags: tags.join(',') }),
      ...(projectId && { projectId }),
    })

    const response = await platformHttpClient.get<ListOnlyTemplatesResponse>(
      `/pages/templates?${queryParams.toString()}`,
    )
    return response.data
  },
}
