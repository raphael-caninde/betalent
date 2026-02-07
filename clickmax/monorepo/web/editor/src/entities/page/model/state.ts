import { Mixin } from 'ts-mixer'
import type { GetSignedUrlResponse } from '@/shared/api/cdn-repository'
import { fileSizeExceeded, getImageDimensionsFromFile } from '@/shared/lib/file-helpers'
import { StatusController } from '@/shared/model/status-controller'
import type {
  GetPageImageSignedUrlPayload,
  ListPagesResponse,
  ShowPageParams,
  UpdatePagePayload,
  UpdatePagePublishPayload,
} from '../api/repository'
import type { PageService } from './service'
import type { Page } from './types'

type UploadImage = { file: File } & Omit<GetPageImageSignedUrlPayload, 'mimetype'>

class ShowPageController extends Mixin(StatusController) {
  params: ShowPageParams | undefined
  data: Page | undefined
}

class UpdatePageController extends Mixin(StatusController) {}

class UpdatePagePublishController extends Mixin(StatusController) {}

class UnpublishPagePublishController extends Mixin(StatusController) {}

class ListPagesController extends Mixin(StatusController) {
  data: ListPagesResponse | undefined
}

export class PageState {
  show = new ShowPageController()
  update = new UpdatePageController()
  updatePagePublish = new UpdatePagePublishController()
  unpublish = new UnpublishPagePublishController()
  list = new ListPagesController()
}

export class PageActions {
  private service
  private state

  constructor(args: { service: PageService; state: PageState }) {
    this.service = args.service
    this.state = args.state
  }

  async show(params: ShowPageParams) {
    const controller = this.state.show
    try {
      controller.__prepareFetch()
      controller.params = params
      const {
        data: { page },
      } = await this.service.show(params)

      const data: Page = {
        ...page,
        ogImageUrl: page.ogImageUrl ? `${page.ogImageUrl}?t=${Date.now()}` : null,
        favIconUrl: page.favIconUrl ? `${page.favIconUrl}?t=${Date.now()}` : null,
      }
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

  async update(payload: UpdatePagePayload) {
    const controller = this.state.update

    try {
      controller.__prepareFetch()

      await this.service.update(payload)

      controller.isSuccess = true
      this.state.show.shouldInvalidate = true

      return { isSuccess: true }
    } catch (_error) {
      return { isSuccess: false, error: 'Ocorreu um erro desconhecido' }
    } finally {
      controller.isLoading = false
    }
  }

  async updatePagePublish(payload: UpdatePagePublishPayload) {
    const controller = this.state.updatePagePublish

    try {
      controller.__prepareFetch()

      await this.service.updatePagePublish(payload)

      controller.isSuccess = true
      this.state.show.shouldInvalidate = true

      return { isSuccess: true }
    } catch (_error) {
      return { isSuccess: false, error: 'Ocorreu um erro desconhecido' }
    } finally {
      controller.isLoading = false
    }
  }

  async unpublish(params: ShowPageParams) {
    const controller = this.state.unpublish

    try {
      controller.__prepareFetch()

      await this.service.unpublish(params)

      controller.isSuccess = true
      this.state.show.shouldInvalidate = true

      return { isSuccess: true }
    } catch (_error) {
      controller.error = 'Ocorreu um erro desconhecido'

      return { isSuccess: false, error: controller.error }
    } finally {
      controller.isLoading = false
    }
  }

  async list(params: ShowPageParams) {
    const controller = this.state.list
    try {
      controller.__prepareFetch()
      const { data } = await this.service.listPages(params)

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

  async uploadImage({
    type,
    file,
    pageSlug,
    projectSlug,
  }: UploadImage & { type: 'favicon' | 'seo' }) {
    try {
      let data: GetSignedUrlResponse

      if (type === 'favicon') {
        const { height, width } = await getImageDimensionsFromFile(file)

        if (height !== 256 || width !== 256) {
          return {
            isSuccess: false,
            error: 'A imagem precisa ter as dimensões 256px / 256px',
          }
        }

        const response = await this.service.getFavImageSignedUrl({
          pageSlug,
          projectSlug,
          mimetype: file.type,
        })

        data = response.data
      } else {
        if (fileSizeExceeded(file.size, 2)) {
          return {
            isSuccess: false,
            error: 'A imagem precisa ter no máximo 2MB',
          }
        }

        const response = await this.service.getSocialImageSignedUrl({
          pageSlug,
          projectSlug,
          mimetype: file.type,
        })

        data = response.data
      }

      await this.service.uploadSignedUrl({ ...data, file })
      this.state.show.shouldInvalidate = true

      return { data, isSuccess: true }
    } catch (_error) {
      return { isSuccess: false, error: 'Ocorreu um erro inesperado' }
    }
  }

  async deleteImage({ type, ...params }: { type: 'favicon' | 'seo' } & ShowPageParams) {
    try {
      if (type === 'favicon') {
        await this.service.deletePageFavImage(params)
      } else {
        await this.service.deletePageSocialImage(params)
      }

      this.state.show.shouldInvalidate = true

      return { isSuccess: true }
    } catch (_error) {
      return { isSuccess: false, error: 'Ocorreu um erro desconhecido' }
    }
  }
}
