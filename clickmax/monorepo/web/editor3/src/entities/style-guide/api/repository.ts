import type {
  CreateStyleGuide2xx,
  CreateStyleGuideBody,
  ListStyleGuides2xxItem,
} from '@clickmax/editor-sdk'
import type { CacheRequestConfig } from 'axios-cache-interceptor'
import { EditorCacheSdk, EditorHttpClient } from '@/shared/api/http-client'
import { resolveCacheKeys } from '@/shared/lib/resolve-cache-keys'

export enum StyleGuideRepositoryCacheKeys {
  BASE_NAME = 'style-guide',
  list = 'list',
}

export interface StyleGuideRepository {
  list(): Promise<ListStyleGuides2xxItem[]>
  create(payload: CreateStyleGuideBody): Promise<CreateStyleGuide2xx>
}

export class StyleGuideRepositoryImpl implements StyleGuideRepository {
  private readonly cacheKeys = resolveCacheKeys(StyleGuideRepositoryCacheKeys.BASE_NAME, [
    StyleGuideRepositoryCacheKeys.list,
  ])

  list() {
    return EditorCacheSdk.listStyleGuides({ id: this.cacheKeys.list } as CacheRequestConfig)
  }

  async create(payload: CreateStyleGuideBody) {
    const styleGuide = await EditorCacheSdk.createStyleGuide(payload)

    await EditorHttpClient.storage.removeByGroup(this.cacheKeys.list)

    return styleGuide
  }
}
