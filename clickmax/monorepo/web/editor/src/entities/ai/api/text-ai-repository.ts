import type { GenerateAiTextBody } from '@clickmax/editor-sdk'
import { EditorCacheSdk } from '@/shared/api/http-client'

export interface TextAIRepository {
  getText(payload: GenerateAiTextBody): Promise<string>
}

export class TextAIRepositoryImpl implements TextAIRepository {
  async getText(payload: GenerateAiTextBody) {
    return EditorCacheSdk.generateAiText(payload)
  }
}
