import { useMutation, useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import type { Structure } from '@/core/model/models/gondola-component'
import {
  type GondulaProduct,
  gondulaProductsFromJson
} from '@/core/model/models/planogram-products'
import type {
  CreatedPlanogramResponse,
  SavePlanogramBody
} from '@/infra/models/planogram/create-or-edit-planogram-models'

import { getErrorFromAxios } from '../helpers/get-error-from-axios'
import { HttpClientWithoutTenant } from '../http-client'
import {
  kanbanFromJson,
  type MarketStructure,
  marketStructureFromJson,
  type OutRangeResponse,
  type Parameters,
  parametersFromJson,
  type ProductsPlanogramResponse
} from './planograms-service'

export const PlanogramHistoryService = {
  list: async ({ planogramId, storeId, tenantId }: PlanogramHistoryQueryParams) => {
    try {
      const { data } = await HttpClientWithoutTenant.get<PlanogramHistoryResponse[]>(
        `/planogram/${planogramId}/tenant/${tenantId}/store/${storeId}/history`,
        {
          params: {
            paginate: false
          }
        }
      )

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  getModificationPoint: async ({
    historyId,
    planogramId,
    storeId,
    tenantId
  }: GetModifiedQueryParams) => {
    try {
      const {
        data: { data }
      } = await HttpClientWithoutTenant.get<CreatedPlanogramResponse>(
        `/planogram/${planogramId}/tenant/${tenantId}/store/${storeId}/history/${historyId}`
      )

      const productsPlanogram = data.products_planogram.map((product) => {
        return gondulaProductsFromJson(product)
      })

      const outRange = data.outRange?.map((product) => {
        return gondulaProductsFromJson(product)
      })

      const added = data?.added?.map((product) => {
        return gondulaProductsFromJson(product)
      })

      const lowPerformance = data?.low_performance?.map((product) => {
        return gondulaProductsFromJson(product)
      })

      const removed = data?.removed?.map((product) => {
        return gondulaProductsFromJson(product)
      })

      const kanban = kanbanFromJson(data.kanban)
      const marketStructure = marketStructureFromJson(data.market_structure)
      const parameters = parametersFromJson(data.parameters)

      return {
        productsPlanogram,
        outRange,
        added,
        lowPerformance,
        removed,
        category: data.category,
        name: data.name,
        status: data.status,
        structure: data.structure,
        sendAt: data.send_at,
        planogramId: data.planogram_id,
        kanban,
        marketStructure,
        parameters
      }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  save: async ({
    tenantId,
    storeId,
    iconName,
    planogramId,
    planogramName,
    kanbanBody,
    structure,
    parameters: { minFronts, shelfForBoxes, shelfInvasion, periodInDays, ...restParameters },
    marketStructure,
    products
  }: SavePlanogramHistory) => {
    const planogram_id = planogramId < 0 ? null : planogramId

    let market_structure = undefined
    if (marketStructure) {
      const { category, segment, subcategory, subsegment, productType } = marketStructure
      market_structure = { category, segment, subcategory, subsegment, product_type: productType }
    }

    try {
      const { data } = await HttpClientWithoutTenant.post('/planogram/history', {
        tenant_id: tenantId,
        store_id: storeId,
        planogram_id,
        category: iconName,
        name: planogramName,
        products,
        structure,
        kanban: kanbanBody,
        parameters: {
          market_structure,
          min_fronts: minFronts,
          shelf_for_boxes: shelfForBoxes,
          shelf_invasion: shelfInvasion,
          period_in_days: periodInDays,
          ...restParameters
        }
      })

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}

export const PlanogramHistoryHooks = {
  useGetHistory: (params: ComputedRef<PlanogramHistoryQueryParams>) => {
    return useQuery({
      queryKey: ['history-planogram', params],
      queryFn: () => PlanogramHistoryService.list(toValue(params)),
      enabled: () => {
        const { planogramId, storeId, tenantId } = toValue(params)
        return !!planogramId && !!storeId && !!tenantId
      }
    })
  },
  useGetModificationPoint: (params: ComputedRef<GetModifiedQueryParams>) => {
    return useQuery({
      queryKey: ['modification-point', params],
      queryFn: () => PlanogramHistoryService.getModificationPoint(toValue(params)),
      enabled: () => {
        const { planogramId, storeId, tenantId, historyId } = toValue(params)
        return !!planogramId && !!storeId && !!tenantId && !!historyId
      }
    })
  },
  useSavePlanogramHistory: () => {
    return useMutation({
      mutationFn: PlanogramHistoryService.save
    })
  }
}

export const PlanogramVersionsService = {
  list: async ({ planogramId, storeId, tenantId }: PlanogramVersionQueryParams) => {
    try {
      const { data } = await HttpClientWithoutTenant.get<PlanogramVersionResponse[]>(
        `/planogram/${planogramId}/tenant/${tenantId}/store/${storeId}/version`
      )

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  getSavedVersion: async ({
    versionId,
    planogramId,
    storeId,
    tenantId
  }: GetSavedVersionQueryParams) => {
    try {
      const { data } = await HttpClientWithoutTenant.get<{ data: ModifiedPointResponse }>(
        `/planogram/${planogramId}/tenant/${tenantId}/store/${storeId}/version/${versionId}`
      )

      const productsPlanogram = data.data.products_planogram.map((product) => {
        return gondulaProductsFromJson(product)
      })

      const outRange = data?.data.outRange?.map((product) => {
        return gondulaProductsFromJson(product)
      })

      const kanban = kanbanFromJson(data.data.kanban)
      const marketStructure = marketStructureFromJson(data.data.market_structure)
      const parameters = parametersFromJson(data.data.parameters)

      return {
        productsPlanogram,
        outRange,
        category: data.data.category,
        name: data.data.name,
        status: data.data.status,
        structure: data.data.structure,
        sendAt: data.data.send_at,
        planogramId: data.data.planogram_id,
        kanban,
        marketStructure,
        parameters
      }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}

export const PlanogramVersionsHooks = {
  useGetPlanogramVersions: (params: ComputedRef<PlanogramHistoryQueryParams>) => {
    return useQuery({
      queryKey: ['planogram-versions', params],
      queryFn: () => PlanogramVersionsService.list(toValue(params)),
      enabled: () => {
        const { planogramId, storeId, tenantId } = toValue(params)
        return !!planogramId && !!storeId && !!tenantId
      }
    })
  },
  useGetSavedVersion: (params: ComputedRef<GetSavedVersionQueryParams>) => {
    return useQuery({
      queryKey: ['saved-version', params],
      queryFn: () => PlanogramVersionsService.getSavedVersion(toValue(params)),
      enabled: () => {
        const { planogramId, storeId, tenantId, versionId } = toValue(params)
        return !!planogramId && !!storeId && !!tenantId && !!versionId
      }
    })
  }
}

interface PlanogramVersionResponse {
  id: number
  created_at: string
}

interface PlanogramVersionQueryParams extends PlanogramHistoryQueryParams {}

interface GetSavedVersionQueryParams extends PlanogramVersionQueryParams {
  versionId: number
}

export interface PlanogramHistoryQueryParams {
  planogramId: number
  storeId: number
  tenantId: number
}

export interface GetModifiedQueryParams extends PlanogramHistoryQueryParams {
  historyId: number
}

interface PlanogramHistoryResponse {
  id: number
  name: string
  created_at: string
}

export interface ModifiedPointResponse {
  category: string
  kanban: Record<string, { active: boolean; itens: string[] }>
  market_structure: Record<string, string[]>
  name: string
  parameters: Record<string, string | number>
  planogram_id: number
  products_planogram: ProductsPlanogramResponse[]
  outRange: OutRangeResponse
  send_at: string
  status: string
  structure: Structure
}

export interface ModifiedPoint {
  productsPlanogram: GondulaProduct[]
  outRange: GondulaProduct[]
  added: GondulaProduct[]
  lowPerformance: GondulaProduct[]
  removed: GondulaProduct[]
  category: string
  name: string
  status: string
  structure: Structure
  sendAt: string
  planogramId: number
  kanban: Record<string, any>
  marketStructure: MarketStructure
  parameters: Parameters
}

interface SavePlanogramHistory extends SavePlanogramBody {}
