import type {
  CreateFolderBody,
  ListFolders2xx,
  ListFoldersParams,
  UpdateFolderBody,
} from '@clickmax/editor-sdk'
import type { CacheRequestConfig } from 'axios-cache-interceptor'
import { EditorCacheSdk, EditorHttpClient } from '@/shared/api/http-client'
import { assembleCacheKey, resolveCacheKeys } from '@/shared/lib/resolve-cache-keys'

export enum AssetFolderRepositoryCacheKeys {
  BASE_NAME = 'image-gallery',
  list = 'list',
}

export interface AssetFolderRepository {
  list(dto: ListFoldersParams): Promise<ListFolders2xx>
  create(dto: CreateFolderBody): Promise<boolean>
  update(folderId: string, payload: UpdateFolderBody): Promise<boolean>
  delete(folderId: string): Promise<boolean>
}

export class AssetFolderRepositoryImpl implements AssetFolderRepository {
  private readonly cacheKeys = resolveCacheKeys(AssetFolderRepositoryCacheKeys.BASE_NAME, [
    AssetFolderRepositoryCacheKeys.list,
  ])

  list(dto: ListFoldersParams) {
    return EditorCacheSdk.listFolders(dto, {
      id: assembleCacheKey(this.cacheKeys.list),
    } as CacheRequestConfig)
  }

  async create(dto: CreateFolderBody) {
    const response = EditorCacheSdk.createFolder(dto)
    await EditorHttpClient.storage.removeByGroup(this.cacheKeys.list)

    return response
  }

  async update(folderId: string, payload: UpdateFolderBody) {
    const response = EditorCacheSdk.updateFolder(folderId, payload)
    await EditorHttpClient.storage.removeByGroup(this.cacheKeys.list)

    return response
  }

  async delete(folderId: string) {
    const response = EditorCacheSdk.deleteFolder(folderId)
    await EditorHttpClient.storage.removeByGroup(this.cacheKeys.list)

    return response
  }
}
