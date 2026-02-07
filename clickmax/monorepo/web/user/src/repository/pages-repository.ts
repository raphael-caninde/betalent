import type {
  ChangeFaviconRequest,
  ChangeSeoImageRequest,
  CreatePageRequest,
  CreatePageResponse,
  DeletePageRequest,
  DuplicatePageRequest,
  EditPageRequest,
  GetChangeFaviconSignedUrlRequest,
  GetPageFiltersRequest,
  GetPageFiltersResponse,
  GetSeoImageUrlRequest,
  ListPageRequest,
  ListPageResponse,
  ListTemplatesV2Response,
  listTemplatesV2Request,
  PackImageRequest,
  RemoveSeoImageRequest,
  ShowPageInfoResponse,
  ShowPageRequest,
  ShowPageResponse,
  ThumbnailRequest,
  ThumbnailResponse,
} from '@/services/pages/pages-contract'
import { platformHttpClient } from '@/shared/api/http-client'
import { queryParams } from '@/utils/query-params'

export const pagesRepository = {
  listAll: async ({
    projectSlug,
    page = 1,
    perPage = 10,
    column,
    order,
    funnelId,
    type,
  }: ListPageRequest) => {
    const queryParamsObj = {
      page,
      perPage,
      column,
      order,
      funnelId,
      type,
    }

    const response = await platformHttpClient.get<ListPageResponse>(
      `/projects/${projectSlug}/pages?${queryParams(queryParamsObj)}`,
    )

    return response.data
  },

  show: async ({ projectSlug, pageSlug }: ShowPageRequest) => {
    const response = await platformHttpClient.get<ShowPageResponse>(
      `/projects/${projectSlug}/pages/${pageSlug}`,
    )

    return response.data.page
  },

  create: async ({ projectSlug, ...payload }: CreatePageRequest) => {
    const response = await platformHttpClient.post<CreatePageResponse>(
      `/projects/${projectSlug}/pages`,
      payload,
    )

    return response.data.page
  },

  edit: async ({ projectSlug, pageSlug, ...payload }: EditPageRequest) => {
    const response = await platformHttpClient.put<CreatePageResponse>(
      `/projects/${projectSlug}/pages/${pageSlug}`,
      payload,
    )

    return response.data.page
  },

  delete: async ({ projectSlug, pageSlug }: DeletePageRequest) => {
    try {
      const response = await platformHttpClient.delete(`/projects/${projectSlug}/pages/${pageSlug}`)

      return response
    } catch (_error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },

  deleteFavicon: async ({ projectSlug, pageSlug }: DeletePageRequest) => {
    try {
      const response = await platformHttpClient.delete(
        `/projects/${projectSlug}/pages/${pageSlug}/fav-image`,
      )

      return response
    } catch (_error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },

  duplicate: async ({ projectSlug, pageSlug }: DuplicatePageRequest) => {
    try {
      const response = await platformHttpClient.get(
        `/projects/${projectSlug}/pages/${pageSlug}/duplicate`,
      )

      return response
    } catch (_error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },

  getPageFilters: async ({
    projectSlug,
    onlyTemplates,
    includeTemplate,
  }: GetPageFiltersRequest) => {
    const queryParamsObj = {
      onlyTemplates,
      includeTemplate,
    }

    const response = await platformHttpClient.get<GetPageFiltersResponse>(
      `/projects/${projectSlug}/pages/filters?${queryParams(queryParamsObj)}`,
    )

    return response?.data?.data
  },

  getChangeFaviconSignedUrl: async ({
    projectSlug,
    pageSlug,
    mimetype,
    file,
  }: GetChangeFaviconSignedUrlRequest) => {
    const response = await platformHttpClient.put<ThumbnailResponse>(
      `/projects/${projectSlug}/pages/${pageSlug}/fav-image`,
      { mimetype: mimetype },
    )

    if (response?.data.signedUrl) {
      await pagesRepository.changeFavicon({ signedUrl: response?.data.signedUrl, file })
    }

    return response
  },

  changeFavicon: async ({ signedUrl, file }: ChangeFaviconRequest) => {
    try {
      const response = await fetch(signedUrl, {
        method: 'PUT',
        body: file,
      })

      return { ok: response.ok }
    } catch (_error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },

  getSeoImageUrl: async ({ projectSlug, pageSlug, file }: GetSeoImageUrlRequest) => {
    const response = await platformHttpClient.put<{
      signedUrl: string
      filename: string
      finalUrl: string
    }>(`/projects/${projectSlug}/pages/${pageSlug}/seo-image`, { mimetype: file.type })

    if (response?.data.signedUrl) {
      await pagesRepository.changeSeoImage({ signedUrl: response?.data.signedUrl, file })
    }

    return response
  },

  changeSeoImage: async ({ signedUrl, file }: ChangeSeoImageRequest) => {
    try {
      const response = await fetch(signedUrl, {
        method: 'PUT',
        body: file,
      })

      return { ok: response.ok }
    } catch (_error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },

  removeSeoImage: async ({ projectSlug, pageSlug }: RemoveSeoImageRequest) => {
    try {
      const response = await platformHttpClient.delete(
        `/projects/${projectSlug}/pages/${pageSlug}/seo-image`,
      )

      return response
    } catch (_error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },

  signed: async ({ signedUrl, file }: { signedUrl: string; file: File }) => {
    try {
      const response = await fetch(signedUrl, {
        method: 'PUT',
        body: file,
      })

      return { ok: response.ok }
    } catch (_error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },

  packImage: async ({ projectSlug, pageSlug, file }: PackImageRequest) => {
    const response = await platformHttpClient.put<ThumbnailResponse>(
      `/projects/${projectSlug}/pages/${pageSlug}/pack-image`,
      { mimetype: file.type },
    )

    const responseSigned = await pagesRepository.signed({
      signedUrl: response.data.signedUrl,
      file,
    })

    if (responseSigned.ok) return response.data.finalUrl
    return null
  },

  thumbnail: async ({ projectSlug, pageSlug, file }: ThumbnailRequest) => {
    const response = await platformHttpClient.put<ThumbnailResponse>(
      `/projects/${projectSlug}/pages/${pageSlug}/thumbnail`,
      { mimetype: file.type },
    )

    const responseSigned = await pagesRepository.signed({
      signedUrl: response.data.signedUrl,
      file,
    })

    if (responseSigned.ok) return response.data.finalUrl
    return null
  },

  showInfo: async ({ pageId }: { pageId: string }) => {
    const response = await platformHttpClient.get<ShowPageInfoResponse>(`/pages/${pageId}`)
    return response.data.page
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
  }: listTemplatesV2Request) => {
    const queryParamsListTemplatesV2 = new URLSearchParams({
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
    })

    const response = await platformHttpClient.get<ListTemplatesV2Response>(
      `/pages/templates?${queryParamsListTemplatesV2.toString()}`,
    )

    return response.data
  },

  listOnlyTemplates: async () => {
    const queryParamsListOnlyTemplates = new URLSearchParams({
      page: '1',
      perPage: '1000',
      isTemplate: 'true',
    })

    const response = await platformHttpClient.get<ListTemplatesV2Response>(
      `/pages/templates?${queryParamsListOnlyTemplates.toString()}`,
    )

    return response.data
  },
  showTemplatePack: async ({
    page = 1,
    perPage = 10,
    order = 'DESC',
    column = 'created_at',
    packName = '',
    isMainPackPage = false,
    type = [],
    category = [],
    tags = [],
  }) => {
    const queryParams = new URLSearchParams({
      page: page.toString(),
      perPage: perPage.toString(),
      order,
      column,
      ...(packName && { packName }),
      ...(isMainPackPage && { isMainPackPage: 'true' }),
      ...(type.length && { type: type.join(',') }),
      ...(category.length && { category: category.join(',') }),
      ...(tags.length && { tags: tags.join(',') }),
    })

    const response = await platformHttpClient.get<ListTemplatesV2Response>(
      `/pages/templates?${queryParams.toString()}`,
    )

    return response.data
  },
}
