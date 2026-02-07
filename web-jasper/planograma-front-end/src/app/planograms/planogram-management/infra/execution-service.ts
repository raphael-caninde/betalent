import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient } from '@/core/infra/http-client'
import { metaFromJson } from '@/core/model/models/meta'

import { ExecutionFromJson, type ExecutionQueryParams } from '../model/models/execution'

export const ExecutionService = {
  list: async ({
    currentPage,
    orderBy,
    orderDirection,
    planogramIds,
    storeIds,
    perPage,
    companyId,
    ...params
  }: ExecutionQueryParams) => {
    try {
      const response = await HttpClient.get<{
        data: Record<string, any>[]
        meta: Record<string, any>
      }>(`/planogram/execution`, {
        params: {
          per_page: perPage,
          page: currentPage,
          planogram_ids: planogramIds,
          store_ids: storeIds,
          order_by: orderBy,
          order_direction: orderDirection,
          company_id_webjasper: companyId,
          ...params
        }
      })

      const confirmExecutionPlanogram = response.data.data.map((planogram, index) => {
        return ExecutionFromJson(planogram, index)
      })

      return {
        data: confirmExecutionPlanogram,
        meta: metaFromJson(response.data.meta)
      }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  uploadImage: async ({ image, planogramId, companyId }: UploadImageBody) => {
    try {
      const formData = new FormData()
      formData.append('images[]', image)
      if (companyId) {
        formData.append('company_id_webjasper', String(companyId))
      }

      const { data } = await HttpClient.post(`/planogram/${planogramId}/upload-images`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  deleteImage: async ({ image, planogramId, companyId }: DeleteImage) => {
    try {
      const { data } = await HttpClient.delete(`/planogram/${planogramId}/delete-image/${image}`, {
        params: {
          company_id_webjasper: companyId
        }
      })
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  observation: async ({ planogramId, annotation, companyId }: Annotation) => {
    try {
      const { data } = await HttpClient.patch(`planogram/${planogramId}/annotation`, {
        annotation,
        company_id_webjasper: companyId
      })
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  approve: async (planogramId: number) => {
    try {
      const { data } = await HttpClient.patch(`/planogram/${planogramId}/executed`)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}

export interface UploadImageBody {
  planogramId: number
  image: File
  companyId?: number
}

export interface DeleteImage {
  planogramId: number
  image: string
  companyId?: number
}

export interface Annotation {
  planogramId: number
  annotation: string
  companyId?: number
}
