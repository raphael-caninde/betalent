import type { PublishPageBody, UpdatePageAutoSaveBody, UpsertPageBody } from '@clickmax/editor-sdk'
import type { EditorRepository } from '../api/repository'

export interface EditorService {
  loadPage(pageId: string): ReturnType<EditorRepository['loadPage']>
  savePage(
    pageId: string,
    payload: UpdatePageAutoSaveBody,
  ): ReturnType<EditorRepository['savePage']>
  publishPage(pageId: string, params: PublishPageBody): ReturnType<EditorRepository['publishPage']>
  updatePage(pageId: string, body: UpsertPageBody): ReturnType<EditorRepository['updatePage']>
}

export class EditorServiceImpl implements EditorService {
  private repository
  constructor(args: { repository: EditorRepository }) {
    this.repository = args.repository
  }

  loadPage(pageId: string) {
    return this.repository.loadPage(pageId)
  }

  savePage(pageId: string, payload: UpdatePageAutoSaveBody) {
    return this.repository.savePage(pageId, payload)
  }

  publishPage(pageId: string, params: PublishPageBody) {
    return this.repository.publishPage(pageId, params)
  }

  updatePage(pageId: string, body: UpsertPageBody) {
    return this.repository.updatePage(pageId, body)
  }
}
