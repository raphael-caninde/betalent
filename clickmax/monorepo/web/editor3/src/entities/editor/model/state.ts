import type { PublishPageBody, UpdatePageAutoSaveBody, UpsertPageBody } from '@clickmax/editor-sdk'
import { Mixin } from 'ts-mixer'
import { proxySet } from 'valtio/utils'
import { AppError } from '@/shared/lib/app-error'
import { StatusController } from '@/shared/model/status-controller'
import type { EditorService } from './service'

class SavePageEditorController extends Mixin(StatusController) {}

class PublishEditorController extends Mixin(StatusController) {}

class UpdateEditorController extends Mixin(StatusController) {}

export class EditorState {
  loadedPlugins = proxySet<string>()

  savePage = new SavePageEditorController()

  publish = new PublishEditorController()

  update = new UpdateEditorController()
}

export class EditorActions {
  private service: EditorService
  private state: EditorState

  constructor(args: { service: EditorService; state: EditorState }) {
    this.service = args.service
    this.state = args.state
  }

  async publish(pageId: string, params: PublishPageBody) {
    const controller = this.state.publish

    try {
      controller.__prepareFetch()

      await this.service.publishPage(pageId, params)

      controller.isSuccess = true

      return { isSuccess: true }
    } catch (_error) {
      controller.error = 'Ocorreu um erro desconhecido'

      return { isSuccess: false, error: controller.error }
    } finally {
      controller.isLoading = false
    }
  }

  async update(pageId: string, body: UpsertPageBody) {
    const controller = this.state.update

    try {
      controller.__prepareFetch()
      await this.service.updatePage(pageId, body)
      controller.isSuccess = true
    } catch (error) {
      const appError = AppError.parse('Update Page', error)

      controller.error = appError.message

      return appError
    } finally {
      controller.isLoading = false
    }

    return
  }

  async savePage(pageId: string, payload: UpdatePageAutoSaveBody) {
    const controller = this.state.publish

    try {
      controller.__prepareFetch()

      await this.service.savePage(pageId, payload)

      controller.isSuccess = true

      return { isSuccess: true }
    } catch (_error) {
      controller.error = 'Ocorreu um erro desconhecido'

      return { isSuccess: false, error: controller.error }
    } finally {
      controller.isLoading = false
    }
  }

  updateLoaderSavePage(isLoading: boolean) {
    this.state.savePage.isLoading = isLoading
  }

  loadPlugin(plugin: string) {
    this.state.loadedPlugins.add(plugin)
  }
}
