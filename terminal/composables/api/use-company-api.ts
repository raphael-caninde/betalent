import type {
  ApiCompaniesListResponse,
  ApiSingleCompanyResponse,
  ApiDeleteResponse,
  CreateCompanyPayload,
  UpdateCompanyPayload,
} from '~/types/company'
import { useRoute } from 'vue-router'
import { computed } from 'vue'

export function useCompanyApi() {
  const route = useRoute()
  const slug = computed(() => route.params.workspace as string)
  const basePath = computed(() => `/api/${slug.value}/companies`)

  const getCompanies = (searchCompany?: Ref<string>) => {
    const key = computed(() => `companies-list-${searchCompany?.value || 'all'}`)

    return useAsyncData(
      key,
      () =>
        $fetch<ApiCompaniesListResponse>(basePath.value, {
          params: { name: searchCompany?.value },
        }),
      {
        transform: (response) => response.data,
        lazy: false,
        default: () => [],
        immediate: true,
      },
    )
  }

  const getCompanyById = (id: string) => {
    return useAsyncData(`company-${id}`, () => $fetch<ApiSingleCompanyResponse>(`${basePath.value}/${id}`), {
      transform: (response) => response.data,
      lazy: true,
      immediate: false,
    })
  }

  const createCompany = (payload: CreateCompanyPayload) => {
    return $fetch<ApiSingleCompanyResponse>(basePath.value, {
      method: 'POST',
      body: payload,
    })
  }

  const updateCompany = (id: string, payload: UpdateCompanyPayload) => {
    return $fetch<ApiSingleCompanyResponse>(`${basePath.value}/${id}`, {
      method: 'PUT',
      body: payload,
    })
  }

  const deleteCompany = (id: string) => {
    return $fetch<ApiDeleteResponse>(`${basePath.value}/${id}`, {
      method: 'DELETE',
    })
  }

  return {
    getCompanies,
    getCompanyById,
    createCompany,
    updateCompany,
    deleteCompany,
  }
}
