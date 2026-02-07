import { useFormatQueryParams } from '@/core/model/hooks/use-format-query-params'

import { getErrorFromAxios } from '../helpers/get-error-from-axios'
import { HttpClient } from '../http-client'

export const FiltersServiceTenant = {
  stores: async () => {
    try {
      const { data } = await HttpClient.get<{ data: FilterTenantResponse[] }>('/filters/stores', {
        params: {
          paginate: false
        }
      })

      const dataFormatted: FilterTenant[] = data.data.map(({ id, name }) => {
        return { value: id, label: name }
      })

      return dataFormatted
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  suppliers: async () => {
    try {
      const { data } = await HttpClient.get<{ data: FilterTenantResponse[] }>('/suppliers')

      const dataFormatted = data.data.map(({ id, name }) => {
        return { value: `${id}`, label: name.trim() }
      })

      return dataFormatted
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  classifications: async () => {
    try {
      const { data } = await HttpClient.get<{ data: FilterTenantResponse[] }>(
        '/trade/classification',
        {
          params: {
            paginate: false
          }
        }
      )

      const dataFormatted: FilterTenant[] = data.data.map(({ id, name }) => {
        return { value: id, label: name }
      })

      return dataFormatted
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  digitalClassifications: async () => {
    try {
      const { data } = await HttpClient.get<{ data: { id: number; name: string; type: string }[] }>(
        '/trade/classification'
      )

      const dataFormatted: FilterTenant[] = data.data.map(({ id, name }) => {
        return { value: id, label: name }
      })

      return dataFormatted
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  planograms: async (queryParams?: FilterPlanogramsTenantQueryParams) => {
    const queryParamsFormatted = useFormatQueryParams(queryParams)

    try {
      const { data } = await HttpClient.get<{ data: FilterTenantResponse[] }>(
        '/filters/planograms',
        {
          params: { ...queryParamsFormatted, paginate: false }
        }
      )

      const dataFormatted: FilterTenant[] = data.data.map(({ id, name }) => {
        return { value: id, label: name }
      })

      return dataFormatted
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  flags: async () => {
    try {
      const { data } = await HttpClient.get<{ data: FilterTenantResponse[] }>('/flag')

      const dataFormatted: FilterTenant[] = data.data.map(({ id, name }) => {
        return { value: id, label: name }
      })

      return dataFormatted
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  categories: async () => {
    try {
      const { data } = await HttpClient.get<{ data: { category: string }[] }>(
        '/filters/categories',
        {
          params: { paginate: false }
        }
      )

      const categories = data?.data.map(({ category }) => {
        return { label: category.trim(), value: category.trim() }
      })

      return categories
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  subCategories: async ({ categories }: { categories?: string[] }) => {
    try {
      const { data } = await HttpClient.get<{ data: { section: string }[] }>(`/filters/sections`, {
        params: { categories: categories, paginate: false }
      })

      const subCategories = data?.data.map(({ section }) => {
        return { label: section, value: section }
      })

      return subCategories
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  segment: async ({
    categories,
    subCategories
  }: {
    categories?: string[]
    subCategories?: string[]
  }) => {
    try {
      const { data } = await HttpClient.get<{ data: { subsection: string }[] }>(
        `/filters/subsections`,
        {
          params: {
            categories: categories,
            sections: subCategories,
            paginate: false
          }
        }
      )

      const segments = data?.data.map(({ subsection }) => {
        return { label: subsection, value: subsection }
      })

      return segments
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  subSegment: async ({
    categories,
    subCategories,
    segments
  }: {
    categories?: string[]
    subCategories?: string[]
    segments?: string[]
  }) => {
    try {
      const { data } = await HttpClient.get<{ data: { group: string }[] }>(`/filters/groups`, {
        params: {
          categories: categories,
          sections: subCategories,
          subsections: segments,
          paginate: false
        }
      })

      const subSegments = data?.data.map(({ group }) => {
        return { label: group, value: group }
      })

      return subSegments
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  product: async ({
    categories,
    subCategories,
    segments,
    subSegments
  }: {
    categories?: string[]
    subCategories?: string[]
    segments?: string[]
    subSegments?: string[]
  }) => {
    try {
      const { data } = await HttpClient.get<{ data: { subgroup: string }[] }>(
        `/filters/subgroups`,
        {
          params: {
            categories: categories,
            sections: subCategories,
            subsections: segments,
            groups: subSegments,
            paginate: false
          }
        }
      )

      const typeProduct = data?.data.map(({ subgroup }) => {
        return { label: subgroup, value: subgroup }
      })

      return typeProduct
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  keyId: async () => {
    try {
      const { data } = await HttpClient.get<{ data: string[] }>(`/trade/key-ids`)

      const dataFormatted = data.data.map((keyId) => {
        return { label: keyId, value: keyId }
      })

      return dataFormatted
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  products: async ({ storeIds, supplierIds }: ProductsSupplierQueryParams) => {
    try {
      const { data } = await HttpClient.get<{ data: ProductsSupplierResponse[] }>(`/product`, {
        params: {
          store_ids: storeIds,
          supplier_ids: supplierIds,
          paginate: false
        }
      })

      const dataFormatted = data.data.map(({ product_client_id, description }) => {
        return { value: `${product_client_id}`, label: description.trim() }
      })

      return dataFormatted
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  users: async () => {
    try {
      const { data } = await HttpClient.get<{ data: FilterTenantResponse[] }>('/user')
      const dataFormatted = data.data.map(({ id, name }) => {
        return { value: `${id}`, label: name.trim() }
      })

      return dataFormatted
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}

export interface ProductsSupplierQueryParams {
  supplierIds?: number[]
  storeIds?: number[]
}

export interface ProductsSupplierResponse {
  id: number
  product_client_id: string
  ean: string
  description: string
  is_active: number
}

export interface FilterPlanogramsTenantQueryParams {
  storeIds?: Array<number> | number
  status?: Array<string>
}

export interface FilterTenantResponse {
  id: number
  name: string
}

export interface FilterTenant {
  value: number
  label: string
}
