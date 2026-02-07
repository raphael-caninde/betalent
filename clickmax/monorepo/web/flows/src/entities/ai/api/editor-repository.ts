import { createEditorApi } from '@clickmax/editor-sdk'
import { editorHttpClient } from '@/shared/api/http-client'

export const editorRepository = createEditorApi(editorHttpClient)
