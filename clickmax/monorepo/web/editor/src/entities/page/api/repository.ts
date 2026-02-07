import type { CacheAxiosResponse } from 'axios-cache-interceptor'
import type { GetSignedUrlResponse } from '@/shared/api/cdn-repository'
import type { HttpClient } from '@/shared/api/http-client'
import { assembleCacheKey, resolveCacheKeys } from '@/shared/lib/resolve-cache-keys'
import type { Page } from '../model/types'

export interface ShowPageParams {
  projectSlug: string
  pageSlug: string
}
export interface GetPageImageSignedUrlPayload extends ShowPageParams {
  mimetype: string
}

export interface ListPagesResponse {
  name?: string
  isFunnel: boolean
  pages: Array<{
    funnelId: string | null
    id: string
    name: string
    slug: string
    thumbnail: string | null
    type: string
  }>
}

export interface UpdatePagePayload extends Omit<Page, 'id'> {
  slug: string
  projectSlug: string
}

export interface UpdatePagePublishPayload extends Omit<Page, 'id'> {
  slug: string
  projectSlug: string
  originalPageSlug: string
}

export type DeletePageImage = ShowPageParams

export interface PageRepository {
  show(params: ShowPageParams): Promise<CacheAxiosResponse<{ page: Page }, ShowPageParams>>

  update(payload: UpdatePagePayload): Promise<CacheAxiosResponse<void, UpdatePagePayload>>

  updatePagePublish(
    payload: UpdatePagePublishPayload,
  ): Promise<CacheAxiosResponse<void, UpdatePagePublishPayload>>

  unpublish(payload: ShowPageParams): Promise<CacheAxiosResponse<void, ShowPageParams>>

  getFavImageSignedUrl(
    payload: GetPageImageSignedUrlPayload,
  ): Promise<CacheAxiosResponse<GetSignedUrlResponse, GetPageImageSignedUrlPayload>>

  getSocialImageSignedUrl(
    payload: GetPageImageSignedUrlPayload,
  ): Promise<CacheAxiosResponse<GetSignedUrlResponse, GetPageImageSignedUrlPayload>>

  listPages(payload: ShowPageParams): Promise<CacheAxiosResponse<ListPagesResponse, ShowPageParams>>

  deletePageFavImage(params: DeletePageImage): Promise<CacheAxiosResponse<void, void>>

  deletePageSocialImage(params: DeletePageImage): Promise<CacheAxiosResponse<void, void>>
}

export enum PageRepositoryCacheKeys {
  BASE_NAME = 'page',
  show = 'show',
}

export class PageRepositoryImpl implements PageRepository {
  private cacheKeys = resolveCacheKeys(PageRepositoryCacheKeys.BASE_NAME, [
    PageRepositoryCacheKeys.show,
  ])
  private httpClient: HttpClient

  constructor(args: { httpClient: HttpClient }) {
    this.httpClient = args.httpClient
  }

  show(params: ShowPageParams) {
    return this.httpClient.get<{ page: Page }, ShowPageParams>(
      `projects/${params.projectSlug}/pages/${params.pageSlug}`,
      {
        id: assembleCacheKey(this.cacheKeys.show, params.projectSlug, params.projectSlug),
      },
    )
  }

  async update(payload: UpdatePagePayload) {
    const response = await this.httpClient.put<void, UpdatePagePayload>(
      `/projects/${payload.projectSlug}/pages/${payload.slug}`,
      payload,
    )

    await this.httpClient.storage.removeByGroup(
      assembleCacheKey(this.cacheKeys.show, payload.projectSlug, payload.projectSlug),
    )

    return response
  }

  async updatePagePublish(payload: UpdatePagePublishPayload) {
    const response = await this.httpClient.put<void, UpdatePagePublishPayload>(
      `/projects/${payload.projectSlug}/pages/${payload.originalPageSlug}`,
      payload,
    )

    await this.httpClient.storage.removeByGroup(
      assembleCacheKey(this.cacheKeys.show, payload.projectSlug, payload.projectSlug),
    )

    return response
  }

  async unpublish(params: ShowPageParams) {
    return this.httpClient.get<void, ShowPageParams>(
      `projects/${params.projectSlug}/pages/${params.pageSlug}/unpublish`,
      {
        id: assembleCacheKey(this.cacheKeys.show, params.projectSlug, params.projectSlug),
      },
    )
  }

  getFavImageSignedUrl(payload: GetPageImageSignedUrlPayload) {
    return this.httpClient.put(
      `/projects/${payload.projectSlug}/pages/${payload.pageSlug}/fav-image`,
      payload,
    )
  }

  getSocialImageSignedUrl(payload: GetPageImageSignedUrlPayload) {
    return this.httpClient.put(
      `/projects/${payload.projectSlug}/pages/${payload.pageSlug}/seo-image`,
      payload,
    )
  }

  async listPages(params: ShowPageParams) {
    return this.httpClient.get(`/projects/${params.projectSlug}/pages/${params.pageSlug}/editorV2`)
  }

  async deletePageFavImage(params: DeletePageImage) {
    const response = this.httpClient.delete(
      `/projects/${params.projectSlug}/pages/${params.pageSlug}/fav-image`,
    )

    await this.httpClient.storage.removeByGroup(
      assembleCacheKey(this.cacheKeys.show, params.projectSlug, params.pageSlug),
    )

    return response
  }

  async deletePageSocialImage(params: DeletePageImage) {
    const response = this.httpClient.delete(
      `/projects/${params.projectSlug}/pages/${params.pageSlug}/seo-image`,
    )

    await this.httpClient.storage.removeByGroup(
      assembleCacheKey(this.cacheKeys.show, params.projectSlug, params.pageSlug),
    )

    return response
  }
}
