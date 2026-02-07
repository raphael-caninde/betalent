import type { ListBlockTemplates2xx, ListBlockTemplatesParams } from '@clickmax/editor-sdk'
import { Mixin } from 'ts-mixer'
import { StatusController } from '@/shared/model/status-controller'
import type { BlockTemplateService } from './service'

class ListBlockTemplatesController extends Mixin(StatusController) {
  data: ListBlockTemplates2xx | undefined
}

export class BlockTemplatesState {
  listBlockTemplates = new ListBlockTemplatesController()
}

export class BlockTemplatesActions {
  private service
  private state

  constructor(args: {
    service: BlockTemplateService
    state: BlockTemplatesState
  }) {
    this.service = args.service
    this.state = args.state
  }

  async listBlockTemplates(params: ListBlockTemplatesParams) {
    const controller = this.state.listBlockTemplates
    try {
      controller.__prepareFetch()
      const data = await this.service.list(params)

      controller.data = data
      controller.isSuccess = true

      return { isSuccess: true, data }
    } catch (_error) {
      controller.error = 'Ocorreu um erro desconhecido'

      return { error: controller.error, isSuccess: false }
    } finally {
      controller.isLoading = false
    }
  }
}
