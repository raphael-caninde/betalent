import { useFormatQueryParams } from '@/core/model/hooks/use-format-query-params'
import type { Structure } from '@/core/model/models/gondola-component'
import { metaFromJson } from '@/core/model/models/meta'
import {
  type GondulaProduct,
  gondulaProductsFromJson,
  graphProductsFromJson,
  graphSupplierFromJson,
  planogramProductsFromJson,
  type PlanogramProductsQueryParams,
  type ProductBody
} from '@/core/model/models/planogram-products'
import {
  planogramFromJson,
  type PlanogramMountQueryParams,
  type PlanogramsQueryParams
} from '@/core/model/models/planograms'

import { DateHelpers, TimeHelpers } from '../helpers/date-helpers'
import { getErrorFromAxios } from '../helpers/get-error-from-axios'
import { HttpClient, HttpClientWithoutTenant } from '../http-client'

export const PlanogramsService = {
  list: async ({ initialDate, finalDate, ...params }: PlanogramsQueryParams) => {
    const initialDateFormatted = initialDate?.toLocaleDateString('en-CA')
    const finalDateFormatted = finalDate?.toLocaleDateString('en-CA')
    //TODO: AJUSTAR STATUS NO BACK, ELE ESTÁ FILTRANDO APENAS PRO UM STATUS E NÃO POR TODOS QUE ENVIA
    const queryParams = useFormatQueryParams({ ...params })

    try {
      const response = await HttpClient.get<{
        data: Record<string, any>[]
        meta: Record<string, any>
      }>(`/planogram`, {
        params: {
          initial_date: initialDateFormatted,
          final_date: finalDateFormatted,
          ...queryParams
        }
      })
      const planograms = response.data.data.map((planogram) => planogramFromJson(planogram))
      const meta = metaFromJson(response.data.meta)
      return { data: planograms, meta }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  teste: async ({
    storeIds,
    tenantId
  }: ListPlanogramsParams): Promise<{ data: PlanogramList[] }> => {
    try {
      const { data } = await HttpClientWithoutTenant.get<{ data: PlanogramListResponse[] }>(
        `/planogram/tenant/${tenantId}/stores`,
        { params: { paginate: false, store_ids: storeIds } }
      )

      return { data: data.data }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  listProducts: async (queryParams: PlanogramProductsQueryParams) => {
    const queryParamsFormatted = useFormatQueryParams(queryParams)

    try {
      const response = await HttpClient.get<{
        data: Record<string, any>[]
        meta: Record<string, any>
      }>(`product-planogram`, {
        params: { ...queryParamsFormatted, company_id_webjasper: queryParamsFormatted?.company_id }
      })
      const planogramsProducts = response.data.data.map((product) => {
        return planogramProductsFromJson(product)
      })

      const meta = metaFromJson(response?.data?.meta)

      const currentHour = new Date()

      return { data: planogramsProducts, meta, currentHour }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  mount: async (params: PlanogramMountQueryParams) => {
    const { planogramId, ean, companyId: company_id_webjasper } = params

    try {
      const response = await HttpClient.get<{
        data: {
          id: number
          observation: string
          products_planogram: ProductsPlanogramResponse[]
          fixture_type: FixtureType
          structure: string
          store_id: number
          graph_products: GraphProductResponse[]
          graph_suppliers: GraphSupplierResponse[]
          flow_direction: string
        }[]
      }>(`/planogram/${planogramId}/mount`, {
        params: {
          ean,
          company_id_webjasper
        }
      })

      return {
        id: response.data.data[0].id,
        fixtureType: response.data.data[0].fixture_type,
        observation: response.data.data[0].observation,
        structure: response.data.data[0].structure,
        storeId: response.data.data[0].store_id,
        flowDirection: response.data.data[0].flow_direction,
        productsPlanogram: response.data.data[0].products_planogram.map((planogram) =>
          gondulaProductsFromJson(planogram)
        ),
        graphSuppliers: Object.values(response.data.data[0].graph_suppliers).map((graphSupplier) =>
          graphSupplierFromJson(graphSupplier)
        ),
        graphProducts: Object.values(response.data.data[0].graph_products).map((graphProduct) =>
          graphProductsFromJson(graphProduct)
        )
      }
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

      const { data } = await HttpClientWithoutTenant.post<{
        data: {
          products_planogram: ProductsPlanogramResponse[]
          outRange: OutRangeResponse
          kanban: KanbanResponse
          added: ProductsPlanogramResponse[]
          low_performance: ProductsPlanogramResponse[]
          removed: ProductsPlanogramResponse[]
          inactive: ProductsPlanogramResponse[]
        }
      }>('/planogram/generate', {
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

      const kanban: Record<string, any> = {
        ...data.data.kanban,
        packagingType: data.data.kanban.packaging_type!
      }

      delete kanban.packaging_type
      return { productPlangoram, outRange, kanban, removed, lowPerformance, added }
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
    fixture_type,
    kanbanBody,
    structure,
    parameters: { minFronts, shelfForBoxes, shelfInvasion, periodInDays, ...restParameters },
    products
  }: SavePlanogramBody) => {
    const planogram_id = planogramId < 0 ? null : planogramId

    try {
      const { data } = await HttpClientWithoutTenant.post<{ planogram_id: number }>('/planogram', {
        tenant_id: tenantId,
        store_id: storeId,
        planogram_id,
        category: iconName,
        name: planogramName,
        fixture_type,
        products,
        structure,
        kanban: kanbanBody,
        parameters: {
          min_fronts: minFronts,
          shelf_for_boxes: shelfForBoxes,
          shelf_invasion: shelfInvasion,
          period_in_days: periodInDays,
          ...restParameters
        }
      })

      const planogramId = data.planogram_id

      return planogramId
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  activate: async ({ planogramId, storeId, tenantId, date }: ActivatePlanogramParams) => {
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
  deactivate: async ({ planogramId, storeId, tenantId }: DeactivatePlanogramParams) => {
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
  marketStructure: async ({
    body,
    storeId,
    tenantId
  }: {
    tenantId: number
    storeId: number
    body: MarketStructureBody
  }) => {
    const { periodInDays, productType, ...rest } = body
    try {
      const { data } = await HttpClientWithoutTenant.post<{
        data: MarketStructureResponse
      }>(`/planogram/market-structure/${tenantId}/${storeId}`, {
        period_in_days: periodInDays,
        market_structure: { product_type: productType, ...rest }
      })

      const marketStructure: MarketStructure = {
        category: [],
        subcategory: [],
        segment: [],
        subsegment: [],
        productType: []
      }

      const marketStructureData = data?.data?.market_structure
      Object.assign(marketStructure, {
        ...marketStructureData,
        productType: marketStructureData?.product_type || []
      })

      return marketStructure
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  searchProducts: async ({ storeIds, tenantId, search, planogramId }: SearchProductsParams) => {
    try {
      const { data } = await HttpClientWithoutTenant.get<SearchProductsResponse>(
        `/planogram/searchproducts/tenant/${tenantId}/stores`,
        {
          params: {
            search,
            planogram_id: planogramId,
            store_ids: storeIds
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
  listFixturesTypes: async () => {
    try {
      const { data } = await HttpClientWithoutTenant.get<{ data: FixtureType[] }>(
        '/planogram/fixture-types'
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}

export interface PlanogramCreated {
  productsPlanogram: GondulaProduct[]
  outRange: GondulaProduct[]
  added: GondulaProduct[]
  removed: GondulaProduct[]
  lowPerformance: GondulaProduct[]
  category: string
  fixtureType: FixtureType
  name: string
  status: string
  structure: Structure
  sendAt: string | null
  planogramId: number
  kanban: Record<string, any>
  marketStructure: MarketStructure
  parameters: Parameters
  imageWidthSpecific: boolean
}

type SearchProductsResponse = Record<string, any>

export type FixtureType =
  | 'GONDOLA'
  | 'PALLET_RACK'
  | 'RACK'
  | 'CHEST_FREEZER'
  | 'UPRIGHT_FREEZER'
  // | 'MINI_GONDOLA'
  | 'REFRIGERATOR'
  | 'FROZEN_ISLAND'
  | 'EXHIBITOR'
// | 'MINI_GONDOLA'
// | 'REFRIGERATOR'

export const TranslateFixtureType = {
  GONDOLA: 'Gôndola',
  CHEST_FREEZER: 'Freezer Horizontal',
  UPRIGHT_FREEZER: 'Freezer Vertical',
  FROZEN_ISLAND: 'Ilha de Congelados',
  REFRIGERATOR: 'Geladeira',
  PALLET_RACK: 'Porta Paletes',
  EXHIBITOR: 'Expositor',
  RACK: 'Rack'
}

export interface FixturesTypesResponse {
  data: FixtureType[]
}

export interface SearchProductsParams extends ListPlanogramsParams {
  search: string
  planogramId: number
}

export interface PlanogramListResponse {
  id: number
  name: string
  category: string
  status: string
  companyName: string
  storeName: string
  dateTime: string // TODO: verificar nome e tipagem
}

export type PlanogramList = PlanogramListResponse

export interface ListPlanogramsParams {
  storeIds?: number[]
  tenantId?: number
}

export interface ActivatePlanogramParams {
  planogramId: number
  tenantId: number
  storeId: number
  date: Date | null | string
}

export interface DeactivatePlanogramParams {
  planogramId: number
  tenantId: number
  storeId: number
}

export interface GeneratePlanogramBody {
  tenantId: number
  storeId: number
  planogramId: number
  planogramName: string
  iconName: string
  marketStructure: {
    category: string[]
    subcategory: string[]
    segment: string[]
    subsegment: string[]
    productType: string[]
    periodInDays: number
  }
  structure?: Structure
  kanbanBody: Record<string, { active: boolean; itens: string[] }>
  parameters: {
    minFronts: number
    shelfForBoxes: number
    shelfInvasion: number
    strategy: string
  }
  removedProducts?: string[]
}

export interface CreatedPlanogramBody {
  tenantId?: number
  storeId?: number
  planogramId?: number
}
export type MarketStructureKeys =
  | 'category'
  | 'subcategory'
  | 'segment'
  | 'subsegment'
  | 'productType'

export interface CreatedPlanogramResponse {
  data: {
    category: string
    fixture_type: FixtureType
    kanban: Record<string, { active: boolean; itens: string[] }>
    market_structure: Record<string, string[]>
    name: string
    parameters: Record<string, string | number>
    planogram_id: number
    products_planogram: ProductsPlanogramResponse[]
    added: ProductsPlanogramResponse[]
    low_performance: ProductsPlanogramResponse[]
    removed: ProductsPlanogramResponse[]
    inactive: ProductsPlanogramResponse[]
    outRange: OutRangeResponse
    send_at: string
    status: string
    structure: Structure
    imageWidthSpecific: 0 | 1
  }
}

export type KanbanBody = Record<string, { active: boolean; itens: string[]; order: number }>

export interface SavePlanogramBody {
  tenantId: number
  storeId: number
  planogramId: number
  planogramName: string
  iconName: string
  fixture_type?: string | null
  structure: Structure
  kanbanBody: KanbanBody
  parameters: {
    minFronts: number
    shelfForBoxes: number
    shelfInvasion: number
    strategy: string
    periodInDays: number
  }
  products: ProductBody[]
}

export interface MarketStructureBody {
  category: string[] | []
  subcategory: string[] | []
  segment: string[] | []
  subsegment: string[] | []
  productType: string[] | []
  periodInDays: number | []
}

export interface MarketStructureResponse {
  market_structure: {
    category?: string[]
    subcategory?: string[]
    segment?: string[]
    subsegment?: string[]
    product_type?: string[]
  }
}

export interface PlanogramProductsGenerate {
  productId: string
  module: number
  shelf: number
  ean: string
  description: string
  front: number
  overlap: number
  back: number
  imageWidth: number
  position: number
  stock: number
  soldPrice: number
  soldQuantity: number
  totalSold: number
  averageCost: number
  averageMargin: number
  averagePrice: number
}

export interface GraphProductResponse {
  ean: string
  occupation: number
  occupationPercent: number
  totalSold: number
  totalSoldPercent: number
  totalSoldQuantity: number
  totalSoldQuantityPercent: number
}

export interface GraphSupplierResponse {
  cnpj: string
  id: number
  itens: GraphProductResponse[]
  name: string
  occupation: number
  occupationPercent: number
  totalSold: number
  totalSoldPercent: number
  totalSoldQuantity: number
  totalSoldQuantityPercent: number
}

export interface ProductsPlanogramResponse {
  back: number
  description: string
  ean: string
  front: number
  id: null | number
  image_width: number
  module: number
  overlap: number
  point_of_sale: true
  position: number
  product: {
    description: string
    ean: string
    id: string
    sales: {
      average_cost: number
      average_margin: number
      average_price: number
      sold_quantity: number
      total_sold: number
    }
    stock: number
    sold_price: number
  }
  product_client_id: string
  productId: string
  shelf: number
  type: null | string
}

export type KanbanResponse = {
  marketing: string[]
  fragrance: string[]
  packaging_type?: string[]
  brand: string[]
  grammage: string[]
}

export type OutRangeResponse = ProductsPlanogramResponse[]

export function marketStructureFromJson(json: Record<string, any>): MarketStructure {
  return {
    category: json.category,
    productType: json.product_type,
    segment: json.segment,
    subcategory: json.subcategory,
    subsegment: json.subsegment
  }
}

export interface MarketStructure {
  category: string[]
  subcategory: string[]
  segment: string[]
  subsegment: string[]
  productType: string[]
}

export function kanbanFromJson(json: Record<string, any>): Record<string, any> {
  return {
    brand: json.brand,
    fragrance: json.fragrance,
    grammage: json.grammage,
    group: json.group,
    marketing: json.marketing,
    packagingType: json.packaging_type || json.packagingType
  }
}

export interface KanbanCategory {
  active: boolean
  itens: string[]
}

export function parametersFromJson(json: Record<string, any>): Parameters {
  return {
    minFronts: json.min_fronts,
    shelfForBoxes: json.shelf_for_boxes,
    shelfInvasion: json.shelf_invasion,
    periodInDays: json.period_in_days,
    strategy: json.strategy
  }
}

export interface Parameters {
  minFronts: number
  shelfForBoxes: number
  shelfInvasion: number
  periodInDays: number
  strategy: string
}
