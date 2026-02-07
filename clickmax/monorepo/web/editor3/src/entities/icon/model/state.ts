import { Mixin } from 'ts-mixer'
import { StatusController } from '@/shared/model/status-controller'
import type { IconService } from './service'
import type { Icon } from './types'

interface IconStateArgs {
  service: IconService
  state: IconState
}

export const ICON_COLLECTION_NAME = 'fa6-solid'

export class IconState extends Mixin(StatusController) {
  icons: Array<Icon> = []
}

export class IconActions {
  private service
  private state

  constructor(args: IconStateArgs) {
    this.service = args.service
    this.state = args.state
  }

  async get() {
    const controller = this.state

    try {
      controller.__prepareFetch()

      const icons = await this.service.getByCollectionName({
        prefix: ICON_COLLECTION_NAME,
      })

      controller.isSuccess = true
      controller.icons = icons

      return { data: icons, isSuccess: true }
    } catch (_error) {
      controller.error = 'Ocorreu um erro ao carregar os ícones'

      return { error: controller.error, isSuccess: false }
    } finally {
      controller.isLoading = false
    }
  }
}
