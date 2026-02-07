import type { CreateStyleGuideBody, ListStyleGuides2xxItem } from '@clickmax/editor-sdk'
import { StatusController } from '@/shared/model/status-controller'
import type { StyleGuideService } from './service'

class ListStyleGuideController extends StatusController {
  data: ListStyleGuides2xxItem[] = []
}

class CreateStyleGuideController extends StatusController {}

export class StyleGuideState {
  list = new ListStyleGuideController()

  create = new CreateStyleGuideController()
}

export class StyleGuideActions {
  private service: StyleGuideService
  private state: StyleGuideState

  constructor(args: { service: StyleGuideService; state: StyleGuideState }) {
    this.service = args.service
    this.state = args.state
  }

  async list() {
    const controller = this.state.list

    try {
      controller.__prepareFetch()
      const data = await this.service.list()

      controller.data = data
      controller.isSuccess = true

      return { data, isSuccess: true }
    } catch (_error) {
      controller.error = 'Ocorreu um erro desconhecido'
      return { error: controller.error, isSuccess: false }
    } finally {
      controller.isLoading = false
    }
  }

  async create(payload: CreateStyleGuideBody) {
    const controller = this.state.create

    try {
      controller.__prepareFetch()

      const data = await this.service.create(payload)
      controller.isSuccess = true
      this.state.list.shouldInvalidate = true

      return { data, isSuccess: true }
    } catch (_error) {
      controller.error = 'Ocorreu um erro desconhecido'

      return { error: controller.error, isSuccess: false }
    } finally {
      controller.isLoading = false
    }
  }
}
