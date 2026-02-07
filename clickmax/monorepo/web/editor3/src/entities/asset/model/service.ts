import type {
  CreateAssetBody,
  GetAssetUploadUrlParams,
  ListAssetsParams,
  SearchUnsplashImagesParams,
  UpdateAssetBody,
} from '@clickmax/editor-sdk'
import type { CacheRequestConfig } from 'axios-cache-interceptor'
import type { CdnRepository, UploadSignedUrlPayload } from '@/shared/api/cdn-repository'
import type { AssetRepository } from '../api/repository'

export interface AssetService {
  list(params: ListAssetsParams): ReturnType<AssetRepository['list']>
  listUnsplash(params: SearchUnsplashImagesParams): ReturnType<AssetRepository['listUnsplash']>
  create(payload: CreateAssetBody): ReturnType<AssetRepository['create']>
  getSignedUrl(payload: GetAssetUploadUrlParams): ReturnType<AssetRepository['getSignedUrl']>
  delete(assetId: string): ReturnType<AssetRepository['delete']>
  update(assetId: string, payload: UpdateAssetBody): ReturnType<AssetRepository['update']>
  getAssetFilters(projectId: string): ReturnType<AssetRepository['getAssetFilters']>

  upload(
    payload: UploadSignedUrlPayload,
    config?: CacheRequestConfig,
  ): ReturnType<CdnRepository['uploadSignedUrl']>
}

export class AssetServiceImpl implements AssetService {
  private assetRepository
  private cdnRepository

  constructor(args: {
    assetRepository: AssetRepository
    cdnRepository: CdnRepository
  }) {
    this.assetRepository = args.assetRepository
    this.cdnRepository = args.cdnRepository
  }

  list(params: ListAssetsParams) {
    return this.assetRepository.list(params)
  }

  listUnsplash(params: SearchUnsplashImagesParams) {
    return this.assetRepository.listUnsplash(params)
  }

  create(payload: CreateAssetBody) {
    return this.assetRepository.create(payload)
  }

  getSignedUrl(paylad: GetAssetUploadUrlParams) {
    return this.assetRepository.getSignedUrl(paylad)
  }

  delete(assetId: string) {
    return this.assetRepository.delete(assetId)
  }

  update(assetId: string, payload: UpdateAssetBody) {
    return this.assetRepository.update(assetId, payload)
  }

  getAssetFilters(projectId: string) {
    return this.assetRepository.getAssetFilters(projectId)
  }

  upload(payload: UploadSignedUrlPayload, config?: CacheRequestConfig) {
    return this.cdnRepository.uploadSignedUrl(payload, config)
  }
}
