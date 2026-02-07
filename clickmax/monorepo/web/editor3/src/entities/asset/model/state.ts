import type {
  CreateAssetBody,
  GetAssetsNumbers2xx,
  ListAssetsParams,
  SearchUnsplashImages2xx,
  SearchUnsplashImagesParams,
  UpdateAssetBody,
} from '@clickmax/editor-sdk'
import type { CancelTokenSource } from 'axios'
import axios, { AxiosError } from 'axios'
import type { CacheRequestConfig } from 'axios-cache-interceptor'
import { Mixin } from 'ts-mixer'
import { AppError } from '@/shared/lib/app-error'
import { getMetaType } from '@/shared/lib/check-mimetype'
import { fileSizeExceeded } from '@/shared/lib/file-helpers'
import { idGenerator } from '@/shared/lib/uuid'
import { StatusController } from '@/shared/model/status-controller'
import type {} from '../api/repository'
import type { AssetService } from './service'
import type { Asset } from './types'

export interface AssetQueue {
  id: string
  name: string
  size: number
  preview: string
  status: 'waiting' | 'uploading' | 'success' | 'error' | 'removed'
  cancelTokenSource: CancelTokenSource
  error?: string
  type?: string
}
class UploadAssetController {
  queue: Array<AssetQueue> = []

  updateAssetStatus(id: string, status: AssetQueue['status']) {
    this.queue = this.queue.map((asset) => {
      if (asset.id !== id) return asset

      return { ...asset, status }
    })
  }

  setAssetError(id: string, error: string) {
    this.queue = this.queue.map((asset) => {
      if (asset.id !== id) return asset

      return { ...asset, error, status: 'error' }
    })
  }

  removeAsset(id: string) {
    this.queue = this.queue.filter((asset) => asset.id !== id)
  }

  clearQueue() {
    this.queue.forEach(({ cancelTokenSource }) => cancelTokenSource.cancel())
    this.queue = []
  }
}

class ListAssetController extends Mixin(StatusController) {
  data: Array<Asset> = []
  meta: {
    countItens: number
    countPages: number
    perPage: number
  } = {
    countItens: 0,
    countPages: 0,
    perPage: 0,
  }
}

class ListUnsplashController extends Mixin(StatusController) {
  data?: SearchUnsplashImages2xx
}
class DeleteAssetController extends Mixin(StatusController) {}
class UpdateAssetController extends Mixin(StatusController) {}
class GetAssetFiltersController extends Mixin(StatusController) {
  data: GetAssetsNumbers2xx = {
    project: {
      id: '',
      image: 0,
      video: 0,
      audio: 0,
      file: 0,
      code: 0,
      zip: 0,
      total: 0,
    },
    folders: [],
  }
}
export class AssetState {
  list = new ListAssetController()
  listUnsplash = new ListUnsplashController()
  upload = new UploadAssetController()
  delete = new DeleteAssetController()
  update = new UpdateAssetController()
  getAssetFilters = new GetAssetFiltersController()
}

export class AssetActions {
  private service: AssetService
  private state: AssetState

  constructor(args: { service: AssetService; state: AssetState }) {
    this.service = args.service
    this.state = args.state
  }

  async list(query: ListAssetsParams) {
    const controller = this.state.list

    try {
      controller.__prepareFetch()

      const response = await this.service.list(query)

      if (query.page && query.page > 1) {
        const combinedData = [...controller.data, ...response.data]
        const uniqueData = combinedData.filter(
          (item, index, self) => index === self.findIndex((t) => t.id === item.id),
        )
        controller.data = uniqueData
        controller.meta = response.meta
        controller.isSuccess = true
      } else {
        controller.data = response.data
        controller.meta = response.meta
        controller.isSuccess = true
      }

      return {
        data: response.data,
        meta: response.meta,
        isSuccess: true,
      }
    } catch (_error) {
      controller.error = 'Ocorreu um erro desconhecido'

      return { isSuccess: false, error: controller.error }
    } finally {
      controller.isLoading = false
    }
  }

  async listUnsplash(query: SearchUnsplashImagesParams) {
    const controller = this.state.listUnsplash

    try {
      controller.__prepareFetch()

      if (!query.query) {
        controller.data = undefined
        controller.isSuccess = true

        return { data: undefined, isSuccess: true }
      }

      const response = await this.service.listUnsplash(query)

      controller.data = response
      controller.isSuccess = true

      return { data: response, isSuccess: true }
    } catch (_error) {
      controller.error = 'Ocorreu um erro desconhecido'

      return { isSuccess: false, error: controller.error }
    } finally {
      controller.isLoading = false
    }
  }

  async create(payload: CreateAssetBody) {
    try {
      const data = await this.service.create(payload)

      return { data, isSuccess: true }
    } catch (_error) {
      return { error: 'Ocorreu um erro desconhecido', isSuccess: false }
    }
  }

  async update(assetId: string, payload: UpdateAssetBody) {
    const controller = this.state.update

    try {
      controller.__prepareFetch()
      await this.service.update(assetId, payload)

      const data = this.state.list.data.map((asset) => {
        if (asset.id === assetId) {
          return { ...asset, ...payload, id: assetId }
        }

        return asset
      })
      this.state.list.data = data
      controller.isSuccess = true

      return { isSuccess: true, data }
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

      const data = this.state.list.data.filter(({ id }) => id !== assetId)
      this.state.list.data = data
      controller.isSuccess = true

      return { isSuccess: true, data }
    } catch (_error) {
      controller.error = 'Ocorreu um erro desconhecido'

      return { isSuccess: false, error: controller.error }
    } finally {
      controller.isLoading = false
    }
  }

  async getAssetFilters(projectId: string) {
    const controller = this.state.getAssetFilters

    try {
      controller.__prepareFetch()

      const response = await this.service.getAssetFilters(projectId)

      controller.data = response

      return {
        data: response,
        isSuccess: true,
      }
    } catch (_error) {
      controller.error = 'Ocorreu um erro desconhecido'

      return { isSuccess: false, error: controller.error }
    } finally {
      controller.isLoading = false
    }
  }

  async uploadSingleFile({
    file,
    config,
    maxFileSize,
  }: {
    maxFileSize: number
    file: File
    config?: CacheRequestConfig
  }) {
    try {
      if (fileSizeExceeded(file.size, maxFileSize)) {
        throw new AppError({
          id: 'MaxFileSizeExceeded',
          message: `Excedeu tamanho máximo (${maxFileSize}mb)`,
        })
      }

      const mimetype = file.type
      const { signedUrl, finalUrl } = await this.service.getSignedUrl({ mimetype })

      await this.service.upload({ signedUrl, file }, config)

      return { isSuccess: true, finalUrl, signedUrl }
    } catch (error) {
      if (error instanceof AxiosError) {
        return {
          isSuccess: false,
          error: error.code === 'ERR_CANCELED' ? 'Arquivo cancelado' : 'Erro no arquivo',
        }
      }

      if (error instanceof AppError) {
        return { isSuccess: false, error: error.message }
      }

      return { isSuccess: false }
    }
  }

  async uploadMultipleFiles({
    files,
    folderId,
    maxFileSize,
    projectId,
  }: {
    files: Array<File>
    folderId: string | undefined
    maxFileSize: number
    projectId?: string
  }) {
    const controller = this.state.upload

    const queueItems = files.map((file) => ({
      id: idGenerator(),
      name: file.name,
      size: file.size,
      preview: URL.createObjectURL(file),
      status: 'waiting',
      cancelTokenSource: axios.CancelToken.source(),
      type: getMetaType(file.type),
    })) satisfies Array<AssetQueue>

    controller.queue = queueItems

    for await (const [index, file] of files.entries()) {
      const currentAsset = queueItems[index]

      try {
        const {
          isSuccess: fileUploaded,
          finalUrl,
          error,
        } = await this.uploadSingleFile({
          file,
          maxFileSize,
          config: {
            cancelToken: currentAsset?.cancelTokenSource.token,
          },
        })

        if (!fileUploaded) {
          this.state.upload.setAssetError(currentAsset?.id || 'sem id', error!)

          continue
        }

        const { data: savedAsset } = await this.create({
          folderId: folderId,
          path: finalUrl!,
          name: file.name,
          type: getMetaType(file.type) as 'image' | 'video' | 'audio' | 'code' | 'zip' | 'file',
          projectId,
        })

        if (!savedAsset) {
          controller.setAssetError(currentAsset?.id || 'sem id', 'Erro inesperado')

          continue
        }

        this.state.list.data.unshift(savedAsset)
        controller.updateAssetStatus(currentAsset?.id || 'sem id', 'success')
      } catch (_error) {
        controller.setAssetError(currentAsset?.id || 'sem id', 'Erro inesperado')
      }
    }
  }

  async uploadUnsplashFile({
    file,
    folderId,
    maxFileSize,
  }: {
    file: File
    folderId: string | undefined
    maxFileSize: number
  }) {
    const controller = this.state.upload

    const currentAsset = {
      id: idGenerator(),
      name: file.name,
      size: file.size,
      preview: URL.createObjectURL(file),
      status: 'waiting',
      cancelTokenSource: axios.CancelToken.source(),
    }

    try {
      const {
        isSuccess: fileUploaded,
        finalUrl,
        error,
      } = await this.uploadSingleFile({
        file,
        maxFileSize,
        config: {
          cancelToken: currentAsset.cancelTokenSource.token,
        },
      })

      if (!fileUploaded) {
        this.state.upload.setAssetError(currentAsset.id, error!)
      }

      const { data: savedAsset } = await this.create({
        folderId: folderId,
        path: finalUrl!,
        name: file.name,
        type: 'image',
      })

      if (!savedAsset) {
        controller.setAssetError(currentAsset.id, 'Erro inesperado')
        return
      }

      this.state.list.data.unshift(savedAsset)
      controller.updateAssetStatus(currentAsset.id, 'success')
      return { savedAsset }
    } catch (_error) {
      controller.setAssetError(currentAsset.id, 'Erro inesperado')
    }

    return
  }
}
