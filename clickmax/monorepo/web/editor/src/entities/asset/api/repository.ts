import type {
  CreateAsset2xx,
  CreateAssetBody,
  GetAssetsNumbers2xx,
  GetAssetUploadUrl2xx,
  GetAssetUploadUrlParams,
  ListAssets2xx,
  ListAssetsParams,
  SearchUnsplashImages2xx,
  SearchUnsplashImagesParams,
  UpdateAssetBody,
} from '@clickmax/editor-sdk'
import type { CacheRequestConfig } from 'axios-cache-interceptor'
import { hash } from 'object-code'
import { EditorCacheSdk, EditorHttpClient, type HttpClient } from '@/shared/api/http-client'
import { resolveCacheKeys } from '@/shared/lib/resolve-cache-keys'

export enum AssetRepositoryCacheKeys {
  BASE_NAME = 'image-gallery',
  list = 'list',
  filters = 'filters',
}

export interface AssetRepository {
  list(params: ListAssetsParams): Promise<ListAssets2xx>
  listUnsplash(params: SearchUnsplashImagesParams): Promise<SearchUnsplashImages2xx>
  create(payload: CreateAssetBody): Promise<CreateAsset2xx>
  getSignedUrl(payload: GetAssetUploadUrlParams): Promise<GetAssetUploadUrl2xx>
  delete(assetId: string): Promise<boolean>
  update(assetId: string, payload: UpdateAssetBody): Promise<boolean>
  getAssetFilters(projectId: string): Promise<GetAssetsNumbers2xx>
}

export class AssetRepositoryImpl implements AssetRepository {
  private readonly cacheKeys = resolveCacheKeys(AssetRepositoryCacheKeys.BASE_NAME, [
    AssetRepositoryCacheKeys.list,
    AssetRepositoryCacheKeys.filters,
  ])

  constructor(args: { httpClient: HttpClient }) {
    args.httpClient.generateKey
  }

  list(dto: ListAssetsParams) {
    return EditorCacheSdk.listAssets(dto, {
      id: `${this.cacheKeys.list}-${hash(dto)}`,
    } as CacheRequestConfig)
  }

  listUnsplash(dto: SearchUnsplashImagesParams) {
    return EditorCacheSdk.searchUnsplashImages(dto, {
      id: `${this.cacheKeys.list}-${hash(dto)}`,
    } as CacheRequestConfig)
  }

  async create(dto: CreateAssetBody) {
    const response = await EditorCacheSdk.createAsset(dto)
    await EditorHttpClient.storage.removeByGroup(this.cacheKeys.list)

    return response
  }

  getSignedUrl(dto: GetAssetUploadUrlParams) {
    return EditorCacheSdk.getAssetUploadUrl(dto, { cache: false } as CacheRequestConfig)
  }

  async delete(assetId: string) {
    const response = await EditorCacheSdk.deleteAsset(assetId)
    await EditorHttpClient.storage.removeByGroup(this.cacheKeys.list)

    return response
  }

  async update(assetId: string, dto: UpdateAssetBody) {
    const response = EditorCacheSdk.updateAsset(assetId, dto)
    await EditorHttpClient.storage.removeByGroup(this.cacheKeys.list)

    return response
  }

  async getAssetFilters(projectId: string) {
    return EditorCacheSdk.getAssetsNumbers(projectId, {
      id: `${this.cacheKeys.filters}-${projectId}`,
    } as CacheRequestConfig)
  }
}
