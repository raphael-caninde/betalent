import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient, HttpClientWithoutTenant } from '@/core/infra/http-client'

export const SelectsService = {
  tenant: {
    stores: async () => {
      try {
        const { data } = await HttpClient.get<SelectResponse>(`/filters/stores`, {
          params: { paginate: false }
        })

        const stores = data.data
          .map(({ id, name }) => {
            return { label: name, value: id }
          })
          .sort((prevCompany, nextCompany) => prevCompany.label.localeCompare(nextCompany.label))

        return stores
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    planograms: async (params: SelectPlanogramParams) => {
      const { storeIds: store_ids, status } = params

      try {
        const { data } = await HttpClient.get<SelectResponse>(`/filters/planograms`, {
          params: { paginate: false, store_ids, status }
        })

        const planograms = data.data
          .map(({ id, name }) => {
            return { label: name, value: id }
          })
          .sort((prevCompany, nextCompany) => prevCompany.label.localeCompare(nextCompany.label))

        return planograms
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    flags: async () => {
      try {
        const { data } = await HttpClient.get<SelectResponse>(`/filters/flags`, {
          params: { paginate: false }
        })

        const flags = data.data
          .map(({ id, name }) => {
            return { label: name, value: id }
          })
          .sort((prevCompany, nextCompany) => prevCompany.label.localeCompare(nextCompany.label))

        return flags
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    categories: async () => {
      try {
        const { data } = await HttpClient.get<{ data: Record<'category', string>[] }>(
          `/filters/categories`,
          {
            params: { paginate: false }
          }
        )

        const categories = data.data
          .map(({ category }) => {
            return { label: category, value: category }
          })
          .sort((prevCompany, nextCompany) => prevCompany.label.localeCompare(nextCompany.label))

        return categories
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    subcategories: async (params: SelectSubcategoriesParams) => {
      const { categories } = params
      try {
        const { data } = await HttpClient.get<{ data: Record<'section', string>[] }>(
          `/filters/sections`,
          {
            params: { paginate: false, categories }
          }
        )

        const subcategories = data.data
          .map(({ section }) => {
            return { label: section, value: section }
          })
          .sort((prevCompany, nextCompany) => prevCompany.label.localeCompare(nextCompany.label))

        return subcategories
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    segments: async (params: SelectSegmentsParams) => {
      const { subcategories, categories } = params
      try {
        const { data } = await HttpClient.get<{ data: Record<'subsection', string>[] }>(
          `/filters/subsections`,
          {
            params: { paginate: false, categories, sections: subcategories }
          }
        )

        const segments = data.data
          .map(({ subsection }) => {
            return { label: subsection, value: subsection }
          })
          .sort((prevCompany, nextCompany) => prevCompany.label.localeCompare(nextCompany.label))

        return segments
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    subsegments: async (params: SelectSubSegmentsParams) => {
      const { subcategories, categories, segments } = params
      try {
        const { data } = await HttpClient.get<{ data: Record<'group', string>[] }>(
          `/filters/groups`,
          {
            params: { paginate: false, categories, sections: subcategories, subsections: segments }
          }
        )

        const subsegments = data.data
          .map(({ group }) => {
            return { label: group, value: group }
          })
          .sort((prevCompany, nextCompany) => prevCompany.label.localeCompare(nextCompany.label))

        return subsegments
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    typeOfProducts: async (params: SelectTypeOfProducts) => {
      const { subcategories, categories, segments, subsegments } = params
      try {
        const { data } = await HttpClient.get<{ data: Record<'subgroup', string>[] }>(
          `/filters/subgroups`,
          {
            params: {
              paginate: false,
              categories,
              sections: subcategories,
              subsections: segments,
              groups: subsegments
            }
          }
        )

        const typeOfProducts = data.data
          .map(({ subgroup }) => {
            return { label: subgroup, value: subgroup }
          })
          .sort((prevCompany, nextCompany) => prevCompany.label.localeCompare(nextCompany.label))

        return typeOfProducts
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    negotiationTypes: async () => {
      try {
        const { data } = await HttpClient.get<{ data: Array<string> }>(
          `trade/contract/negotiation-types/all`
        )

        const labels: Record<string, string> = {
          trade: 'Espaços Físicos',
          retail_media: 'Retail Media',
          check_stand: 'Check Stand'
        }

        const negotiationTypes = data.data.map((type) => {
          return { label: labels[type], value: type }
        })

        return negotiationTypes
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    }
  },
  webjasper: {
    companies: async () => {
      try {
        const { data } = await HttpClientWithoutTenant.get<SelectResponse>(`/companies`, {
          params: { paginate: false }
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
    stores: async (companyId: number) => {
      try {
        const { data } = await HttpClientWithoutTenant.get<SelectResponse>(
          `/company/${companyId}/stores`,
          {
            params: { paginate: false }
          }
        )

        const stores = data.data
          .map(({ id, name }) => {
            return { label: name, value: id }
          })
          .sort((prevCompany, nextCompany) => prevCompany.label.localeCompare(nextCompany.label))

        return stores
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    planograms: async (params: SelectPlanogramParams) => {
      const { companyId, storeIds: store_ids, status } = params

      try {
        const { data } = await HttpClientWithoutTenant.get<SelectResponse>(
          `/company/${companyId}/planograms`,
          {
            params: { paginate: false, store_ids, status }
          }
        )

        const planograms = data.data
          .map(({ id, name }) => {
            return { label: name, value: id }
          })
          .sort((prevCompany, nextCompany) => prevCompany.label.localeCompare(nextCompany.label))

        return planograms
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    flags: async (companyId: number) => {
      try {
        const { data } = await HttpClientWithoutTenant.get<SelectResponse>(
          `/company/${companyId}/flags`,
          {
            params: { paginate: false }
          }
        )

        const flags = data.data
          .map(({ id, name }) => {
            return { label: name, value: id }
          })
          .sort((prevCompany, nextCompany) => prevCompany.label.localeCompare(nextCompany.label))

        return flags
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    categories: async (companyId: number) => {
      try {
        const { data } = await HttpClientWithoutTenant.get<{ data: Record<'category', string>[] }>(
          `/company/${companyId}/categories`,
          {
            params: { paginate: false }
          }
        )

        const categories = data.data
          .map(({ category }) => {
            return { label: category, value: category }
          })
          .sort((prevCompany, nextCompany) => prevCompany.label.localeCompare(nextCompany.label))

        return categories
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    subcategories: async (params: SelectSubcategoriesParams) => {
      const { categories, companyId } = params

      try {
        const { data } = await HttpClientWithoutTenant.get<{ data: Record<'section', string>[] }>(
          `/company/${companyId}/sections`,
          {
            params: { paginate: false, categories }
          }
        )

        const subcategories = data.data
          .map(({ section }) => {
            return { label: section, value: section }
          })
          .sort((prevCompany, nextCompany) => prevCompany.label.localeCompare(nextCompany.label))

        return subcategories
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    segments: async (params: SelectSegmentsParams) => {
      const { categories, subcategories: sections, companyId } = params

      try {
        const { data } = await HttpClientWithoutTenant.get<{
          data: Record<'subsection', string>[]
        }>(`/company/${companyId}/subsections`, {
          params: { paginate: false, categories, sections }
        })

        const segments = data.data
          .map(({ subsection }) => {
            return { label: subsection, value: subsection }
          })
          .sort((prevCompany, nextCompany) => prevCompany.label.localeCompare(nextCompany.label))

        return segments
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    subsegments: async (params: SelectSubSegmentsParams) => {
      const { subcategories, categories, segments, companyId } = params
      try {
        const { data } = await HttpClientWithoutTenant.get<{ data: Record<'group', string>[] }>(
          `/company/${companyId}/groups`,
          {
            params: { paginate: false, categories, sections: subcategories, subsections: segments }
          }
        )

        const subsegments = data.data
          .map(({ group }) => {
            return { label: group, value: group }
          })
          .sort((prevCompany, nextCompany) => prevCompany.label.localeCompare(nextCompany.label))

        return subsegments
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    typeOfProducts: async (params: SelectTypeOfProducts) => {
      const { subcategories, categories, segments, subsegments, companyId } = params
      try {
        const { data } = await HttpClientWithoutTenant.get<{ data: Record<'subgroup', string>[] }>(
          `/company/${companyId}/subgroups`,
          {
            params: {
              paginate: false,
              categories,
              sections: subcategories,
              subsections: segments,
              groups: subsegments
            }
          }
        )

        const typeOfProducts = data.data
          .map(({ subgroup }) => {
            return { label: subgroup, value: subgroup }
          })
          .sort((prevCompany, nextCompany) => prevCompany.label.localeCompare(nextCompany.label))

        return typeOfProducts
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    }
  }
}

interface SelectResponse {
  data: { id: number; name: string }[]
}

export interface SelectPlanogramParams {
  companyId?: number
  storeIds?: number[]
  status?: string[]
}

export interface SelectSubcategoriesParams {
  companyId?: number
  categories?: string[]
}

export interface SelectSegmentsParams extends SelectSubcategoriesParams {
  subcategories?: string[]
}

export interface SelectSubSegmentsParams extends SelectSegmentsParams {
  segments?: string[]
}

export interface SelectTypeOfProducts extends SelectSubSegmentsParams {
  subsegments?: string[]
}

export type StringOrStrings = string | string[]

export type NumberOrNumbers = number | number[]
