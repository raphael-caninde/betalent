import type { GenerateAiTextBody } from '@clickmax/editor-sdk'
import { StatusController } from '@/shared/model/status-controller'
import type { TextAIService } from './service'

class GetTextAIController extends StatusController {}

export class TextAIState {
  getText = new GetTextAIController()
}

export class TextAIActions {
  private service: TextAIService
  private state: TextAIState

  constructor(args: { service: TextAIService; state: TextAIState }) {
    this.service = args.service
    this.state = args.state
  }

  async getText(payload: GenerateAiTextBody) {
    const controller = this.state.getText

    try {
      controller.__prepareFetch()

      const data = await this.service.getText(payload)
      controller.isSuccess = true
      this.state.getText.shouldInvalidate = true

      return { data, isSuccess: true }
    } catch (_error) {
      controller.error = 'Ocorreu um erro desconhecido'

      return { error: controller.error, isSuccess: false }
    } finally {
      controller.isLoading = false
    }
  }
}
