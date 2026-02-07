import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClientWithoutTenant } from '@/core/infra/http-client'
import { metaFromJson } from '@/core/model/models/meta'

import type {
  ImageBank,
  ImageBankParams,
  ImageBankResponse,
  UpdateImageProductParams,
  UpdateManyProductsBody,
  UpdateProductParams,
  UploadFileParams
} from '../model/models/image-library'

export const ImageBankService = {
  //TODO: FALTA ORDENAÇÃO
  list: async (params: ImageBankParams) => {
    const {
      search,
      perPage,
      page,
      companyId,
      storeId,
      categories,
      subcategories,
      segments,
      subsegments,
      productType,
      period,
      eans
    } = params

    const startDate = DateHelpers.localeToIsoDateString(period?.[0])
    const endDate = DateHelpers.localeToIsoDateString(period?.[1])

    try {
      const { data } = await HttpClientWithoutTenant.get<{
        data: ImageBankResponse[]
        meta: Record<any, any>
      }>(`/company/${companyId}/bank-image`, {
        params: {
          search,
          per_page: perPage,
          page,
          store_id: storeId,
          categories,
          sections: subcategories,
          subsections: segments,
          groups: subsegments,
          subgroups: productType,
          start_date: startDate,
          end_date: endDate,
          eans
        }
      })

      const imageBankList: ImageBank[] = data.data.map(({ image_url, ...rest }) => {
        return { imageUrl: image_url, ...rest }
      })

      return { data: imageBankList, meta: metaFromJson(data.meta) }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  downloadTemplate: async () => {
    try {
      const { data } = await HttpClientWithoutTenant.get<{ url: string }>(
        '/bank-image/download-archive'
      )

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  uploadFile: async (params: UploadFileParams) => {
    const { file } = params
    const formData = new FormData()
    formData.append('file', file)

    try {
      const { data } = await HttpClientWithoutTenant.post<{
        data: ImageBankResponse[]
      }>('/bank-image/upload-archive', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      const imageBankList: ImageBank[] = data.data.map(({ image_url, ...rest }) => {
        return { imageUrl: image_url, ...rest }
      })

      return { data: imageBankList }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  updateProduct: async (params: UpdateProductParams) => {
    const { productId, ...rest } = params
    try {
      const { data } = await HttpClientWithoutTenant.patch(`/product/${productId}`, { ...rest })

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  updateMultipleProducts: async (body: UpdateManyProductsBody[]) => {
    try {
      const { data } = await HttpClientWithoutTenant.patch('/product', { products: body })

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  updateImageProduct: async (params: UpdateImageProductParams) => {
    const { productId, image } = params
    const formData = new FormData()
    formData.append('image', image)

    try {
      const { data } = await HttpClientWithoutTenant.post(`/product/${productId}/image`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
