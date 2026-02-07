import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient } from '@/core/infra/http-client'
import { metaFromJson } from '@/core/model/models/meta'

import { QrCodeFromJson, type QrCodeQueryParams } from '../model/models/qr-code'
export const QrCodeService = {
  list: async ({
    perPage,
    currentPage,
    planogramIds,
    storeIds,
    orderBy,
    orderDirection,
    companyId,
    ...params
  }: QrCodeQueryParams) => {
    try {
      const response = await HttpClient.get<{
        data: Record<string, any>[]
        meta: Record<string, any>
      }>(`/planogram/qr-code`, {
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
      const QrCode = response.data.data.map((planogram) => {
        return QrCodeFromJson(planogram)
      })
      return {
        data: QrCode,
        meta: metaFromJson(response.data.meta)
      }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
