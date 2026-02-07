import { useFormatQueryParams } from '@/core/model/hooks/use-format-query-params'
import type {
  FiltersCategoriesResponse,
  FiltersCompanyResponse,
  FiltersSegmentResponse,
  FiltersStoresResponse,
  FiltersSubCategoriesResponse,
  FiltersSubSegmentsResponse,
  FiltersTypeProductsResponse
} from '@/core/model/models/filters'

import { getErrorFromAxios } from '../helpers/get-error-from-axios'
import { HttpClientWithoutTenant } from '../http-client'
//TODO: Colocar search no listUsers
export const FiltersServiceWebjasper = {
  listCompanies: async () => {
    try {
      const { data } = await HttpClientWithoutTenant.get<FiltersCompanyResponse>(`/companies`, {
        params: {
          paginate: false
        }
      })

      const companies = data.data
        .map(({ id, name }) => {
          return { label: name, value: id }
        })
        .sort((prevCompany, nextCompany) => prevCompany.label.localeCompare(nextCompany.label))

      return companies
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  listStores: async ({ companyId }: { companyId: number }) => {
    try {
      const { data } = await HttpClientWithoutTenant.get<FiltersStoresResponse>(
        `/company/${companyId}/stores`,
        {
          params: {
            paginate: false
          }
        }
      )

      const stores = data?.data.map(({ id, name }) => {
        return { label: name, value: id }
      })

      return stores
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  listPlanograms: async (queryParams: {
    companyId?: number
    storeIds?: number
    status: string[]
  }) => {
    const { company_id, store_ids, status } = useFormatQueryParams(queryParams)
    try {
      const { data } = await HttpClientWithoutTenant.get<{ data: { id: number; name: string }[] }>(
        `/company/${company_id}/planograms`,
        {
          params: {
            paginate: false,
            store_ids,
            status
          }
        }
      )

      const response = data.data.map(({ id, name }) => {
        return { value: id, label: name }
      })

      return response
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  listFlags: async ({ companyId }: { companyId?: number }) => {
    try {
      const { data } = await HttpClientWithoutTenant.get<{ data: { id: number; name: string }[] }>(
        `/company/${companyId}/flags`,
        {
          params: {
            paginate: false
          }
        }
      )

      const response = data.data.map(({ id, name }) => {
        return { value: id, label: name }
      })

      return response
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  listCategories: async ({ companyId }: CategoryParams) => {
    try {
      const { data } = await HttpClientWithoutTenant.get<FiltersCategoriesResponse>(
        `/company/${companyId}/categories`,
        {
          params: {
            paginate: false
          }
        }
      )

      const categories = data?.data.map(({ category }) => {
        return { label: category, value: category }
      })

      return categories
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  listSubCategories: async ({ companyId, categories }: SubCategoriesParams) => {
    try {
      const { data } = await HttpClientWithoutTenant.get<FiltersSubCategoriesResponse>(
        `/company/${companyId}/sections`,
        { params: { categories: categories, paginate: false } }
      )

      const subCategories = data?.data.map(({ section }) => {
        return { label: section, value: section }
      })

      return subCategories
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  listSegment: async ({ companyId, categories, subCategories }: SegmentsParams) => {
    try {
      const { data } = await HttpClientWithoutTenant.get<FiltersSegmentResponse>(
        `/company/${companyId}/subsections`,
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
  listSubSegment: async ({ companyId, categories, subCategories, segments }: SubSegmentsParams) => {
    try {
      const { data } = await HttpClientWithoutTenant.get<FiltersSubSegmentsResponse>(
        `/company/${companyId}/groups`,
        {
          params: {
            categories: categories,
            sections: subCategories,
            subsections: segments,
            paginate: false
          }
        }
      )

      const subSegments = data?.data.map(({ group }) => {
        return { label: group, value: group }
      })

      return subSegments
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  listProduct: async ({
    companyId,
    categories,
    subCategories,
    segments,
    subSegments
  }: ProductTypeParams) => {
    try {
      const { data } = await HttpClientWithoutTenant.get<FiltersTypeProductsResponse>(
        `/company/${companyId}/subgroups`,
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
  listUsers: async ({ search }: { search?: string }) => {
    try {
      const { data } = await HttpClientWithoutTenant.get<{ data: { id: number; name: string }[] }>(
        '/users',
        {
          params: {
            per_page: 500,
            search
          }
        }
      )

      const usersFormatted = data.data.map(({ id, name }) => {
        return { value: id, label: name }
      })

      return usersFormatted
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}

export interface CategoryParams {
  companyId?: number
}

export interface SubCategoriesParams {
  companyId?: number
  categories?: string[]
}

export interface SegmentsParams {
  companyId?: number
  categories?: string[]
  subCategories?: string[]
}

export interface SubSegmentsParams {
  companyId?: number
  categories?: string[]
  subCategories?: string[]
  segments?: string[]
}

export interface ProductTypeParams {
  companyId?: number
  categories?: string[]
  subCategories?: string[]
  segments?: string[]
  subSegments?: string[]
}
