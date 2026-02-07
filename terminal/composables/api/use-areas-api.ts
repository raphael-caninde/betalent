import type { ApiSingleAreaResponse, ApiDeleteResponse, CreateAreaPayload, UpdateAreaPayload, Area } from '~/types/area'

interface AreasFilters {
  name?: string
  page?: number
  limit?: number
}

export function useAreasApi() {
  const route = useRoute()
  const slug = computed(() => route.params.workspace as string)
  const basePath = computed(() => `/api/${slug.value}/areas`)

  const getAreas = (filters?: Ref<AreasFilters>) => {
    const internalFilters = filters ?? ref({})
    const asyncDataKey = computed(() => `areas-list-${slug.value}-${JSON.stringify(internalFilters.value)}`)

    return useAsyncData(
      asyncDataKey.value,
      async () => {
        if (!basePath.value || !slug.value) {
          return { data: [], total: 0, page: 1, limit: 10, totalPages: 0 }
        }
        return await $fetch<{
          data: Area[]
          total: number
          page: number
          limit: number
          totalPages: number
        }>(basePath.value, { query: internalFilters.value })
      },
      {
        lazy: false,
        default: () => ({ data: [], total: 0, page: 1, limit: 10, totalPages: 0 }),
        immediate: true,
        watch: [basePath, internalFilters],
      },
    )
  }

  const getAreaById = (id: string) => {
    return useAsyncData(`area-${id}`, () => $fetch<ApiSingleAreaResponse>(`${basePath.value}/${id}`), {
      transform: (response) => response.data,
      lazy: true,
      immediate: false,
    })
  }

  const createArea = async (payload: CreateAreaPayload) => {
    const response = await $fetch<ApiSingleAreaResponse>(basePath.value, {
      method: 'POST',
      body: payload,
    })
    return response.data
  }

  const updateArea = async (id: string, payload: UpdateAreaPayload) => {
    const response = await $fetch<ApiSingleAreaResponse>(`${basePath.value}/${id}`, {
      method: 'PUT',
      body: payload,
    })
    return response.data
  }

  const deleteArea = (id: string) => {
    return $fetch<ApiDeleteResponse>(`${basePath.value}/${id}`, {
      method: 'DELETE',
    })
  }

  return {
    getAreas,
    getAreaById,
    createArea,
    updateArea,
    deleteArea,
  }
}
