import type { PublishPageBody, UpdatePageAutoSaveBody, UpsertPageBody } from '@clickmax/editor-sdk'
import type { CacheRequestConfig } from 'axios-cache-interceptor'
import type { ProjectData } from 'grapesjs'
import { EditorCacheSdk } from '@/shared/api/http-client'

export interface EditorRepository {
  loadPage(pageId: string): Promise<ProjectData>
  savePage(pageId: string, payload: UpdatePageAutoSaveBody): Promise<boolean>
  publishPage(pageId: string, params: PublishPageBody): Promise<boolean>
  updatePage(pageId: string, body: UpsertPageBody): Promise<boolean>
}

export class EditorRepositoryImpl implements EditorRepository {
  loadPage(pageId: string) {
    return EditorCacheSdk.getPageAutoSave(pageId, {
      cache: false,
    } as CacheRequestConfig) as Promise<ProjectData>
  }

  savePage(pageId: string, payload: UpdatePageAutoSaveBody) {
    return EditorCacheSdk.updatePageAutoSave(pageId, payload)
  }

  publishPage(pageId: string, body: PublishPageBody) {
    return EditorCacheSdk.publishPage(pageId, body)
  }

  updatePage(pageId: string, body: UpsertPageBody) {
    return EditorCacheSdk.upsertPage(pageId, body)
  }
}
