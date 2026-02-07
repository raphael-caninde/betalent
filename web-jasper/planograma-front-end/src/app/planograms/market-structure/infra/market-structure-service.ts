import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClientWithoutTenant } from '@/core/infra/http-client'
import { metaFromJson } from '@/core/model/models/meta'

import {
  generateListFromJson,
  type GenerateListParams,
  type GenerateListResponse,
  type ListMarketStructureParams,
  productMarketStructureFromJson,
  type ProductMarketStructureResponse,
  type RequestAIBody,
  type ResponseAIParams,
  type ResponseIA,
  type SaveList,
  type UpdateProductMarketStructure
} from '../model/models/market-acess'

export const MarketStructureService = {
  list: async (params: ListMarketStructureParams) => {
    try {
      const {
        categories,
        subCategories: sections,
        segments: subsections,
        subSegments: groups,
        productType: subgroups,
        searchEan: search_ean,
        searchDescription: search_description,
        search,
        orderBy: order_by,
        orderDirection: order_direction,
        storeIds: store_ids,
        companyIds: tenant_ids,
        perPage: per_page,
        page
      } = params

      const { data } = await HttpClientWithoutTenant.get<{
        data: ProductMarketStructureResponse[]
        meta: Record<any, any>
      }>('/market-structure/base', {
        params: {
          categories,
          sections,
          subsections,
          groups,
          subgroups,
          search_ean,
          search_description,
          search,
          order_by,
          order_direction,
          per_page,
          page,
          store_ids,
          tenant_ids
        }
      })

      const productMarketStructure = data.data.map((product) => {
        return productMarketStructureFromJson(product)
      })

      return { data: productMarketStructure, meta: metaFromJson(data.meta) }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  update: async (products: UpdateProductMarketStructure[]) => {
    try {
      const productsFormatted = products.map(({ ...rest }) => {
        return {
          ...rest
        }
      })
      const { data } = await HttpClientWithoutTenant.put('/market-structure/base', {
        products: productsFormatted
      })
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  generateList: async (params: GenerateListParams) => {
    const {
      categories,
      subCategories,
      segments,
      subSegments,
      typeProduct,
      storeIds,
      companyId,
      searchDescription,
      searchEan,
      search,
      perPage,
      page,
      orderBy,
      orderDirection
    } = params

    try {
      const { data } = await HttpClientWithoutTenant.get<{
        data: GenerateListResponse[]
        meta: Record<any, any>
      }>('/market-structure/tenant', {
        params: {
          tenant_ids: [companyId],
          store_ids: storeIds,
          categories,
          sections: subCategories,
          subsections: segments,
          groups: subSegments,
          subgroups: typeProduct,
          search_ean: searchEan,
          search_description: searchDescription,
          search: search === '' ? undefined : search,
          per_page: perPage,
          page,
          order_by: orderBy === '' ? undefined : orderBy,
          order_direction: orderDirection === '' ? undefined : orderDirection
        }
      })

      const productMarketStructure = data.data.map((product) => {
        return generateListFromJson(product)
      })

      return { data: productMarketStructure, meta: metaFromJson(data.meta) }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  saveList: async ({ products, batchId }: { products: SaveList[]; batchId: string }) => {
    try {
      const productsFormatted = products.map(({ ...rest }) => {
        return {
          ...rest
        }
      })

      const { data } = await HttpClientWithoutTenant.post('/market-structure/base', {
        products: productsFormatted,
        batch_id: batchId
      })

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  requestAI: async ({ body, tenantIds }: RequestAIBody) => {
    try {
      const { data } = await HttpClientWithoutTenant.post<{ id: string }>(
        `/market-structure/resquest-ia`,
        {
          eans: body
        },
        {
          params: {
            tenant_ids: tenantIds
          }
        }
      )

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  listResponseAI: async (params: ResponseAIParams) => {
    const { batchId, orderDirection, orderBy, perPage, ...rest } = params

    try {
      const { data } = await HttpClientWithoutTenant.get<{
        data?: ResponseIA[]
        request_counts?: {
          total: number
          completed: number
          failed: number
        }
        meta?: Record<any, any>
      }>(`/market-structure/response-ia`, {
        params: {
          batch_id: batchId,
          paginate: false,
          per_page: perPage,
          order_by: orderBy,
          order_direction: orderDirection,
          ...rest
        }
      })

      const responseIA = data?.data?.map((product) => {
        return generateListFromJson(product)
      })

      const meta = data?.meta && metaFromJson(data.meta)

      const requestCounts = data?.request_counts

      return { data: responseIA, requestCounts, meta, updated: new Date() }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  listRequestsIA: async ({
    tenantIds,
    page,
    perPage
  }: {
    tenantIds: number
    search?: string
    perPage?: number
    page?: number
    orderBy?: string
    orderDirection?: '' | 'asc' | 'desc'
    batchId?: string | null
  }) => {
    try {
      const { data } = await HttpClientWithoutTenant.get<{
        data: ListRequestIA[]
        meta: Record<any, any>
      }>(`/market-structure/list-response-ia`, {
        params: {
          tenant_ids: [tenantIds],
          page,
          per_page: perPage
        }
      })

      const metaFormatted = metaFromJson(data.meta)

      return { data: data.data, meta: metaFormatted }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  categories: async (params: MarketStructureCategories) => {
    const { storeIds, companyId } = params
    try {
      const { data } = await HttpClientWithoutTenant.get<{ category: Array<string> }>(
        `/market-structure/filter/categories`,
        {
          params: {
            tenant_ids: [companyId],
            store_ids: storeIds
          }
        }
      )

      const dataFormatted = arrayFromFilter(data.category)

      return dataFormatted
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  subCategories: async (params: MarketStructureSubCategories) => {
    const { storeIds, companyId, categories } = params
    try {
      const { data } = await HttpClientWithoutTenant.get<{ section: Array<string> }>(
        `/market-structure/filter/sections`,
        {
          params: {
            tenant_ids: [companyId],
            store_ids: storeIds,
            categories
          }
        }
      )

      const dataFormatted = arrayFromFilter(data.section)

      return dataFormatted
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  segments: async (params: MarketStructureSegments) => {
    const { storeIds, companyId, categories, subCategories } = params
    try {
      const { data } = await HttpClientWithoutTenant.get<{ subsection: Array<string> }>(
        `/market-structure/filter/subsections`,
        {
          params: {
            tenant_ids: [companyId],
            store_ids: storeIds,
            categories,
            sections: subCategories
          }
        }
      )

      const dataFormatted = arrayFromFilter(data.subsection)

      return dataFormatted
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  subSegments: async (params: MarketStructureSubSegments) => {
    const { storeIds, companyId, categories, subCategories, segments } = params
    try {
      const { data } = await HttpClientWithoutTenant.get<{ group: Array<string> }>(
        `/market-structure/filter/groups`,
        {
          params: {
            tenant_ids: [companyId],
            store_ids: storeIds,
            categories,
            sections: subCategories,
            subsections: segments
          }
        }
      )

      const dataFormatted = arrayFromFilter(data.group)

      return dataFormatted
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  productType: async (params: MarketStructureProductType) => {
    const { storeIds, companyId, categories, subCategories, segments, subSegments } = params
    try {
      const { data } = await HttpClientWithoutTenant.get<{ subgroup: Array<string> }>(
        `/market-structure/filter/subgroups`,
        {
          params: {
            tenant_ids: [companyId],
            store_ids: storeIds,
            categories,
            sections: subCategories,
            subsections: segments,
            groups: subSegments
          }
        }
      )

      const dataFormatted = arrayFromFilter(data.subgroup)

      return dataFormatted
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  updateMarketProductData: async (params: UpdateMarketProductData) => {
    const { file } = params

    const formData = new FormData()
    formData.append('file', file)
    try {
      const { data } = await HttpClientWithoutTenant.post('/product', formData)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}

export interface UpdateMarketProductData {
  file: File
}

export interface ListRequestIA {
  id: number
  batch_id: string
  support_id: number
  tenant_id: number
  content: string
  status: string
  total: number
  completed: number
  failed: number
  result: string
  created_at: string
  updated_at: string
  deleted_at: string
}

export interface MarketStructureCategories {
  companyId?: number
  storeIds?: Array<number>
}

export interface MarketStructureSubCategories {
  companyId?: number
  storeIds?: Array<number>
  categories?: Array<string>
}

export interface MarketStructureSegments {
  companyId?: number
  storeIds?: Array<number>
  categories?: Array<string>
  subCategories?: Array<string>
}

export interface MarketStructureSubSegments {
  companyId?: number
  storeIds?: Array<number>
  categories?: Array<string>
  subCategories?: Array<string>
  segments?: Array<string>
}

export interface MarketStructureProductType {
  companyId?: number
  storeIds?: Array<number>
  categories?: Array<string>
  subCategories?: Array<string>
  segments?: Array<string>
  subSegments?: Array<string>
}

function arrayFromFilter(array?: string[]) {
  if (!array) return
  return array.map((item) => {
    return { value: item, label: item }
  })
}
