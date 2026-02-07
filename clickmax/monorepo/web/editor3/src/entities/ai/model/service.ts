import type { GenerateAiTextBody } from '@clickmax/editor-sdk'
import type { TextAIRepository } from '../api/text-ai-repository'

export interface TextAIService {
  getText(payload: GenerateAiTextBody): ReturnType<TextAIRepository['getText']>
}

export class TextAIServiceImpl implements TextAIService {
  private repository
  constructor(args: { repository: TextAIRepository }) {
    this.repository = args.repository
  }

  getText(payload: GenerateAiTextBody) {
    return this.repository.getText(payload)
  }
}
