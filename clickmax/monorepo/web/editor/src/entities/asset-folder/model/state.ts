import type { CreateFolderBody, UpdateFolderBody } from '@clickmax/editor-sdk'
import { Mixin } from 'ts-mixer'
import { StatusController } from '@/shared/model/status-controller'
import type { AssetFolderService } from './service'
import type { AssetFolder } from './types'

class ListAssetFolderController extends Mixin(StatusController) {
  data: Array<AssetFolder> = []
}
class CreateAssetFolderController extends Mixin(StatusController) {}
class DeleteAssetFolderController extends Mixin(StatusController) {}
class UpdateAssetFolderController extends Mixin(StatusController) {}

class CurrentFolderController {
  id: undefined | string
  name: undefined | string
  isGlobal: undefined | boolean
}

export class AssetFolderState {
  list = new ListAssetFolderController()
  create = new CreateAssetFolderController()
  delete = new DeleteAssetFolderController()
  update = new UpdateAssetFolderController()
  currentFolder = new CurrentFolderController()
}

export class AssetFolderActions {
  private service: AssetFolderService
  private state: AssetFolderState

  constructor(args: { service: AssetFolderService; state: AssetFolderState }) {
    this.service = args.service
    this.state = args.state
  }

  async list() {
    const controller = this.state.list

    try {
      controller.__prepareFetch()

      const response = await this.service.list({
        page: 1,
        perPage: 1000,
      })

      controller.data = response.data
      controller.isSuccess = true

      return { data: response.data, isSuccess: true }
    } catch (_error) {
      controller.error = 'Ocorreu um erro desconhecido'

      return { error: controller.error, isSuccess: false }
    } finally {
      controller.isLoading = false
    }
  }

  async create(payload: CreateFolderBody) {
    const controller = this.state.create

    try {
      controller.__prepareFetch()

      await this.service.create(payload)

      controller.isSuccess = true

      return { isSuccess: true }
    } catch (_error) {
      controller.error = 'Ocorreu um erro desconhecido'

      return { isSuccess: false, error: controller.error }
    } finally {
      controller.isLoading = false
    }
  }

  async delete(assetId: string) {
    const controller = this.state.delete

    try {
      controller.__prepareFetch()

      await this.service.delete(assetId)

      controller.isSuccess = true
      this.state.list.shouldInvalidate = true

      return { isSuccess: true }
    } catch (_error) {
      controller.error = 'Ocorreu um erro desconhecido'

      return { isSuccess: false, error: controller.error }
    } finally {
      controller.isLoading = false
    }
  }

  async update(folderId: string, payload: UpdateFolderBody) {
    const controller = this.state.update

    try {
      controller.__prepareFetch()

      await this.service.update(folderId, payload)

      controller.isSuccess = true
      this.state.list.shouldInvalidate = true

      return { isSuccess: true }
    } catch (_error) {
      controller.error = 'Ocorreu um erro desconhecido'

      return { isSuccess: false, error: controller.error }
    } finally {
      controller.isLoading = false
    }
  }

  setCurrentFolder(id: string, name: string) {
    this.state.currentFolder.id = id
    this.state.currentFolder.name = name
  }
}
