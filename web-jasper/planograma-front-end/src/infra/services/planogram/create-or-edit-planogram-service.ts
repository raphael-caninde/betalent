import { DateHelpers, TimeHelpers } from '@/core/infra/helpers/date-helpers'
import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient, HttpClientWithoutTenant } from '@/core/infra/http-client'
import {
  type CreatedPlanogramBody,
  kanbanFromJson,
  marketStructureFromJson,
  parametersFromJson
} from '@/core/infra/service/planograms-service'
import { gondulaProductsFromJson } from '@/core/model/models/planogram-products'

import type {
  ActivatePlanogramParams,
  CreatedPlanogramResponse,
  DeactivatePlanogramParams,
  GeneratePlanogramBody,
  GeneratePlanogramResponse,
  GetHistoryByIdParams,
  SavePlanogramBody,
  SearchProductsParams,
  SearchProductsResponse
} from '../../models/planogram/create-or-edit-planogram-models'

export const CreateOrEditPlanogramService = {
  tenant: {
    searchProducts: async (params: SearchProductsParams) => {
      const { search, planogramId, storeId, companyId: company_id_webjasper } = params
      try {
        const { data } = await HttpClient.get<SearchProductsResponse>(
          `/planogram/searchproducts/store/${storeId}`,
          {
            params: {
              search,
              planogram_id: planogramId,
              company_id_webjasper
            }
          }
        )

        const products = Object.values(data).map((product) => {
          return gondulaProductsFromJson(product)
        })

        return products
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    created: async (params: CreatedPlanogramBody) => {
      const { tenantId: tenant_id, storeId: store_id, planogramId: planogram_id } = params

      try {
        const { data } = await HttpClient.post<CreatedPlanogramResponse>('/planogram/generate', {
          tenant_id,
          store_id,
          planogram_id,
          company_id_webjasper: tenant_id
        })

        const response = formatCreatedPlanogramResponse(data)
        return response
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    generate: async (params: GeneratePlanogramBody) => {
      const {
        storeId,
        planogramId,
        planogramName,
        marketStructure: { periodInDays, productType, ...restMarketStructure },
        kanbanBody,
        structure,
        parameters: { minFronts, shelfForBoxes, shelfInvasion, ...restParameters }
      } = params

      try {
        const planogram_id = planogramId < 0 ? null : planogramId

        const { data } = await HttpClient.post<GeneratePlanogramResponse>('/planogram/generate', {
          store_id: storeId,
          planogram_id,
          category: 'ACHOCOLATADOS',
          name: planogramName,
          market_structure: {
            ...restMarketStructure,
            product_type: productType
          },
          structure,
          kanban: kanbanBody,
          parameters: {
            min_fronts: minFronts,
            shelf_for_boxes: shelfForBoxes,
            shelf_invasion: shelfInvasion,
            ...restParameters,
            period_in_days: periodInDays
          }
        })

        const productPlangoram = data.data.products_planogram.map((product: any) => {
          return gondulaProductsFromJson(product)
        })

        const outRange = data.data?.outRange?.map((product: any) => {
          return gondulaProductsFromJson(product)
        })

        const added = data?.data.added?.map((product) => {
          return gondulaProductsFromJson(product)
        })

        const lowPerformance = data?.data.low_performance?.map((product) => {
          return gondulaProductsFromJson(product)
        })

        const removed = data?.data.removed?.map((product) => {
          return gondulaProductsFromJson(product)
        })

        const inactive = data?.data.inactive?.map((product) => {
          return gondulaProductsFromJson(product)
        })

        const kanban: Record<string, any> = {
          ...data.data.kanban,
          packagingType: data.data.kanban.packaging_type!
        }

        delete kanban.packaging_type
        return { productPlangoram, outRange, kanban, removed, lowPerformance, added, inactive }
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    activate: async (params: ActivatePlanogramParams) => {
      const { planogramId, storeId, date } = params
      const dateLocale = DateHelpers.localeToIsoDateString(date?.toString() ?? '')
      const timeLocale = TimeHelpers.isoToLocaleTimeString(date?.toString() ?? '')
      const dateFormatted = `${dateLocale} ${timeLocale}`

      try {
        const { data } = await HttpClient.put(
          `planogram/${planogramId}/activate/store/${storeId}`,
          {
            date: date === null ? date : dateFormatted
          }
        )

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    deactivate: async (params: DeactivatePlanogramParams) => {
      const { planogramId, storeId } = params
      try {
        const { data } = await HttpClient.put(
          `/planogram/${planogramId}/deactivate/store/${storeId}`
        )

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    save: async (params: SavePlanogramBody) => {
      const {
        storeId,
        iconName,
        planogramId,
        planogramName,
        update,
        kanbanBody,
        flowDirection: flow_direction,
        structure,
        parameters: { minFronts, shelfForBoxes, shelfInvasion, periodInDays, ...restParameters },
        products,
        marketStructure,
        fixtureType: fixture_type
      } = params

      const market_structure = marketStructure
        ? {
            ...marketStructure,
            product_type: marketStructure?.productType
          }
        : undefined

      const planogram_id = planogramId < 0 ? null : planogramId

      try {
        const { data } = await HttpClient.post<{ planogram_id: number }>('/planogram', {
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
          },
          fixture_type,
          flow_direction,
          update
        })

        const planogramId = data.planogram_id

        return planogramId
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    }
  },
  webjasper: {
    searchProducts: async (params: SearchProductsParams) => {
      const { search, planogramId: planogram_id, storeId, companyId } = params
      try {
        const { data } = await HttpClientWithoutTenant.get<SearchProductsResponse>(
          `/planogram/searchproducts/tenant/${companyId}/store/${storeId}`,
          {
            params: {
              search,
              planogram_id
            }
          }
        )

        const products = Object.values(data).map((product) => {
          return gondulaProductsFromJson(product)
        })

        return products
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    created: async (params: CreatedPlanogramBody) => {
      const { tenantId: tenant_id, storeId: store_id, planogramId: planogram_id } = params

      try {
        const { data } = await HttpClientWithoutTenant.post<CreatedPlanogramResponse>(
          '/planogram/generate',
          {
            tenant_id,
            store_id,
            planogram_id
          }
        )

        const response = formatCreatedPlanogramResponse(data)

        return response
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    generate: async (params: GeneratePlanogramBody) => {
      const {
        tenantId: tenant_id,
        storeId: store_id,
        iconName: category,
        planogramId,
        planogramName: name,
        marketStructure: { periodInDays, productType, ...restMarketStructure },
        kanbanBody,
        structure,
        parameters: { minFronts, shelfForBoxes, shelfInvasion, ...restParameters },
        removedProducts: removed_products
      } = params

      try {
        const planogram_id = planogramId < 0 ? null : planogramId

        const { data } = await HttpClientWithoutTenant.post<GeneratePlanogramResponse>(
          '/planogram/generate',
          {
            tenant_id,
            store_id,
            planogram_id,
            category,
            name,
            market_structure: {
              ...restMarketStructure,
              product_type: productType
            },
            structure,
            kanban: kanbanBody,
            parameters: {
              min_fronts: minFronts,
              shelf_for_boxes: shelfForBoxes,
              shelf_invasion: shelfInvasion,
              ...restParameters,
              period_in_days: periodInDays
            },
            removed_products
          }
        )

        const productPlangoram = data.data.products_planogram.map((product: any) => {
          return gondulaProductsFromJson(product)
        })

        const outRange = data.data?.outRange?.map((product: any) => {
          return gondulaProductsFromJson(product)
        })

        const added = data?.data.added?.map((product) => {
          return gondulaProductsFromJson(product)
        })

        const lowPerformance = data?.data.low_performance?.map((product) => {
          return gondulaProductsFromJson(product)
        })

        const removed = data?.data.removed?.map((product) => {
          return gondulaProductsFromJson(product)
        })

        const inactive = data?.data.inactive?.map((product) => {
          return gondulaProductsFromJson(product)
        })

        const kanban: Record<string, any> = {
          ...data.data.kanban,
          packagingType: data.data.kanban.packaging_type!
        }

        delete kanban.packaging_type
        return { productPlangoram, outRange, kanban, removed, lowPerformance, added, inactive }
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    activate: async (params: ActivatePlanogramParams) => {
      const { planogramId, storeId, tenantId, date } = params
      const dateLocale = DateHelpers.localeToIsoDateString(date?.toString() ?? '')
      const timeLocale = TimeHelpers.isoToLocaleTimeString(date?.toString() ?? '')
      const dateFormatted = `${dateLocale} ${timeLocale}`

      try {
        const { data } = await HttpClientWithoutTenant.put(
          `planogram/${planogramId}/activate/tenant/${tenantId}/store/${storeId}`,
          {
            date: date === null ? date : dateFormatted
          }
        )

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    deactivate: async (params: DeactivatePlanogramParams) => {
      const { planogramId, storeId, tenantId } = params
      try {
        const { data } = await HttpClientWithoutTenant.put(
          `/planogram/${planogramId}/deactivate/tenant/${tenantId}/store/${storeId}`
        )

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    save: async (params: SavePlanogramBody) => {
      const {
        tenantId,
        storeId,
        iconName,
        planogramId,
        planogramName,
        update,
        kanbanBody,
        flowDirection: flow_direction,
        structure,
        fixtureType: fixture_type,
        parameters: { minFronts, shelfForBoxes, shelfInvasion, periodInDays, ...restParameters },
        products,
        marketStructure
      } = params

      let market_structure = undefined
      if (marketStructure) {
        const { category, segment, subcategory, subsegment, productType } = marketStructure
        market_structure = { category, segment, subcategory, subsegment, product_type: productType }
      }

      const planogram_id = planogramId < 0 ? null : planogramId

      try {
        const { data } = await HttpClientWithoutTenant.post<{ planogram_id: number }>(
          '/planogram',
          {
            tenant_id: tenantId,
            store_id: storeId,
            planogram_id,
            category: iconName,
            name: planogramName,
            flow_direction,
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
            },
            fixture_type,
            update
          }
        )

        const planogramId = data.planogram_id

        return planogramId
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    getHistoryById: async ({ historyId, planogramId, storeId, tenantId }: GetHistoryByIdParams) => {
      try {
        const { data } = await HttpClientWithoutTenant.get<CreatedPlanogramResponse>(
          `/planogram/${planogramId}/tenant/${tenantId}/store/${storeId}/history/${historyId}`
        )

        const response = formatCreatedPlanogramResponse(data)
        return response
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    }
  }
}

function formatCreatedPlanogramResponse({ data }: CreatedPlanogramResponse) {
  const productsPlanogram = data.products_planogram.map((product) => {
    return gondulaProductsFromJson(product)
  })

  const outRange = data?.outRange?.map((product) => {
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

  const inactive = data?.inactive?.map((product) => {
    return gondulaProductsFromJson(product)
  })

  const fixtureType = data.fixture_type
  const flowDirection = data.flow_direction

  const kanban = kanbanFromJson(data.kanban)
  const marketStructure = marketStructureFromJson(data.market_structure)
  const parameters = parametersFromJson(data.parameters)

  return {
    productsPlanogram,
    fixtureType,
    inactive,
    added,
    lowPerformance,
    removed,
    outRange,
    category: data.category,
    name: data.name,
    status: data.status,
    structure: data.structure,
    sendAt: data.send_at,
    planogramId: data.planogram_id,
    kanban,
    marketStructure,
    parameters,
    imageWidthSpecific: data.imageWidthSpecific === 1,
    flowDirection
  }
}
