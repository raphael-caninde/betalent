import type { ListBlockTemplates2xx, ListBlockTemplatesParams } from '@clickmax/editor-sdk'
import { EditorCacheSdk } from '@/shared/api/http-client'

export interface BlockTemplatesRepository {
  list(payload: ListBlockTemplatesParams): Promise<ListBlockTemplates2xx>
}

export class BlockTemplatesImpl implements BlockTemplatesRepository {
  list(params: ListBlockTemplatesParams) {
    return EditorCacheSdk.listBlockTemplates(params)
  }
}
