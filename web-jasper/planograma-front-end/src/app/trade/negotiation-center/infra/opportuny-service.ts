import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient } from '@/core/infra/http-client'
import { metaFromJson } from '@/core/model/models/meta'

import {
  type OpportunityCreate,
  type OpportunityQueryParams,
  type OpportunityUpdate,
  opportunyFromJson,
  type UpdateOpportunityImage
} from '../model/models/opportuny'

export const OpportunyService = {
  getAll: async ({
    currentPage,
    orderDirection,
    orderBy,
    perPage,
    ...params
  }: OpportunityQueryParams) => {
    try {
      const { data } = await HttpClient.get<{
        data: Record<string, any>[]
        meta: Record<string, any>
      }>('/trade/classification', {
        params: {
          per_page: perPage,
          page: currentPage,
          order_by: orderBy,
          order_direction: orderDirection,
          ...params
        }
      })
      const opportunities = data.data.map((opportunity) => opportunyFromJson(opportunity))
      const meta = metaFromJson(data.meta)
      return { data: opportunities, meta }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  updateOpportunity: async (classificationId: number, opportunity: OpportunityUpdate) => {
    try {
      const response = await HttpClient.patch<{ success: string }>(
        `/trade/classification/${classificationId}`,
        { ...opportunity }
      )
      return response.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  activateOpportunity: async (classificationId: number) => {
    try {
      await HttpClient.patch(`/trade/classification/${classificationId}/active`)
      return 'Opportunity activated successfully'
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  deactivateOpportunity: async (classificationId: number) => {
    try {
      await HttpClient.patch(`/trade/classification/${classificationId}/inactive`)
      return 'Opportunity deactivated successfully'
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  createOpportunity: async (opportunityData: OpportunityCreate) => {
    try {
      const formData = new FormData()
      formData.append('name', opportunityData.name)
      formData.append('key', opportunityData.key)
      formData.append('value', String(opportunityData.value))
      formData.append('type', opportunityData.type)

      if (opportunityData.image) {
        formData.append('image', opportunityData.image)
      }

      const response = await HttpClient.post('trade/classification', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      return response.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  updateOpportunityImage: async (opportunity: UpdateOpportunityImage) => {
    try {
      const formData = new FormData()
      formData.append('image', opportunity.image)

      const response = await HttpClient.post(
        `/trade/classification/${opportunity.id}/image`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      )
      return response.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  deleteOpportunity: async (id: number) => {
    try {
      const response = await HttpClient.delete(`/trade/classification/${id}`)
      return response.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
