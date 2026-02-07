import { createEditorApi } from '@clickmax/editor-sdk'
import { EditorHttpClientV2 } from '@/shared/api/http-client'

export const editorRepository = createEditorApi(EditorHttpClientV2)

export type ContentVersionListPayload = {
  pageId: string
}

export type ContentVersionShowPayload = {
  contentId: string
}

export type ContentVersionChangePayload = {
  contentId: string
  pageId: string
}

export type VersionContentItem = {
  id: string
  contentId: string

  model: any
  createdAt: string
}

export type ContentVersionListResponse = Array<VersionContentItem>
