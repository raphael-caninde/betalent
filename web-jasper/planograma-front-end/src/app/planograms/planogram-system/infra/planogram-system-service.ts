import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClientWithoutTenant } from '@/core/infra/http-client'
import type { ProductsPlanogramResponse } from '@/core/infra/service/planograms-service'
import { gondulaProductsFromJson } from '@/core/model/models/planogram-products'

export const PlanogramSystemService = {
  publicPlanogram: async (params: PlanogramSystemParams) => {
    try {
      const { planogramId: planogram_id, storeId: store_id, tenantId: tenant_id } = params

      const { data } = await HttpClientWithoutTenant.get<{
        data: {
          id: number
          observation: string
          products_planogram: ProductsPlanogramResponse[]
          structure: string
          created_at: string
          name: string
          store_name: string
        }
      }>('/public/planogram', {
        params: { planogram_id, store_id, tenant_id }
      })

      return {
        id: data.data.id,
        observation: data.data.observation,
        structure: data.data.structure,
        productsPlanogram: data.data.products_planogram.map((planogram) =>
          gondulaProductsFromJson(planogram)
        ),
        name: data.data.name,
        createdAt: data.data.created_at,
        storeName: data.data.store_name
      }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  comment: async (body: CommentBody) => {
    try {
      const {
        phoneNumber: phone_number,
        tenantId: tenant_id,
        planogramId: planogram_id,
        ...rest
      } = body

      const { data } = await HttpClientWithoutTenant.post(
        `/public/planogram/${planogram_id}/comment`,
        { ...rest, phone_number, tenant_id, planogram_id }
      )

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}

export interface PlanogramSystemParams {
  tenantId: string
  planogramId: string
  storeId: string
}

export interface CommentBody {
  tenantId: string
  planogramId: string
  comment: string
  name: string
  title: string
  email: string
  phoneNumber: string
}
