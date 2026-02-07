import type { UploadConfigThumbnail2xx } from '@clickmax/affiliates-sdk'
import type {
  AssetsListResponse,
  ListFoldersResponse,
  ProjectAssetsResponse,
  ShowFolderResponse,
} from '@/services/editor/editor-contracts'
import { editorHttpClient } from '@/shared/api/http-client'
import { queryParams } from '@/utils/query-params'

export const editorRepository = {
  listAllFolders: async ({ projectId }: { projectId: string }) => {
    const queryParamsObj = { projectId }

    const response = await editorHttpClient.get<ListFoldersResponse>(
      `/asset-folders?${queryParams(queryParamsObj)}`,
    )
    return response.data
  },
  listAllAssets: async ({
    page = '1',
    perPage = '10',
    projectId,
    folderId,
    type,
    order,
    searchText,
  }: {
    page: string
    perPage: string
    projectId: string
    folderId?: string
    type?: string[]
    column?: string
    order?: string
    searchText?: string
  }) => {
    try {
      const queryParamsObj = new URLSearchParams({
        page,
        perPage,
        projectId,
        ...(folderId && { folderId }),
        ...(order && order !== 'RECENT' && { order }),
        ...(searchText && { searchText }),
        ...(type?.length && { type: type.join(',') }),
      })

      const response = await editorHttpClient.get<AssetsListResponse>(
        `/assets?${queryParamsObj.toString()}`,
      )

      return response.data
    } catch (_error) {
      throw {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  showProjectAssets: async ({ id }: { id: string }) => {
    const response = await editorHttpClient.get<ProjectAssetsResponse>(`/assets/project/${id}`)
    return response.data
  },
  editFolder: async ({ id, name }: { id: string; name: string }) => {
    try {
      const response = await editorHttpClient.put(`/asset-folders/${id}`, {
        name,
      })

      return response
    } catch (_error) {
      throw {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  deleteFolder: async ({ id }: { id: string }) => {
    try {
      const response = await editorHttpClient.delete(`/asset-folders/${id}`)

      return response
    } catch (_error) {
      throw {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  createFolder: async (payload: { projectId: string; name: string }) => {
    try {
      const response = await editorHttpClient.post('/asset-folders', payload)

      return response
    } catch (_error) {
      throw {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  uploadAsset: async (mimetype: string) => {
    try {
      const response = await editorHttpClient.get<UploadConfigThumbnail2xx>(
        `/assets/upload?mimetype=${mimetype}`,
      )

      return response.data
    } catch (_error) {
      throw {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  createUploadAsset: async (payload: {
    path: string
    name: string
    type: string
    alt: string
    folderId: string
    projectId: string
  }) => {
    try {
      const response = await editorHttpClient.post('/assets', payload)

      return response
    } catch (_error) {
      throw {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  deleteAsset: async ({ id }: { id: string }) => {
    try {
      const response = await editorHttpClient.delete(`/assets/${id}`)

      return response
    } catch (_error) {
      throw {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  editAsset: async ({
    id,
    payload,
  }: {
    id: string
    payload: {
      alt?: string
      name?: string
    }
  }) => {
    try {
      const response = await editorHttpClient.put(`/assets/${id}`, payload)

      return response
    } catch (_error) {
      throw {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  showFolder: async ({ id }: { id: string }) => {
    const response = await editorHttpClient.get<ShowFolderResponse>(`/asset-folders/${id}`)
    return response.data
  },
}
