import { useRoute } from 'vue-router'
import { computed } from 'vue'

import type {
  ConfinedSpace,
  ApiSingleConfinedSpaceResponse,
  ApiDeleteResponse,
  CreateConfinedSpacePayload,
  UpdateConfinedSpacePayload,
} from '~/types/confined-space'

interface ConfinedSpaceFilters {
  name?: string
  tag?: string
  page?: number
  limit?: number
}

export function useConfinedSpaceApi() {
  const route = useRoute()
  const slug = computed(() => route.params.workspace as string)
  const basePath = computed(() => `/api/${slug.value}/confined-spaces`)

  const getConfinedSpaces = (filters?: Ref<ConfinedSpaceFilters>) => {
    const internalFilters = filters ?? ref({})
    const asyncDataKey = computed(() => `confined-spaces-list-${JSON.stringify(internalFilters.value)}`)

    return useAsyncData(
      asyncDataKey,
      () =>
        $fetch<{
          data: ConfinedSpace[]
          total: number
          page: number
          limit: number
          totalPages: number
        }>(basePath.value, { query: internalFilters.value }),
      {
        lazy: true,
        default: () => ({ data: [], total: 0, page: 1, limit: 10, totalPages: 0 }),
        immediate: true,
        watch: [internalFilters],
      },
    )
  }

  const getConfinedSpaceById = (id: string) => {
    return useAsyncData(
      `confined-space-${id}`,
      () => $fetch<ApiSingleConfinedSpaceResponse>(`${basePath.value}/${id}`),
      {
        transform: (response) => response.data,
        lazy: true,
        immediate: false,
      },
    )
  }

  const createConfinedSpace = async (payload: CreateConfinedSpacePayload) => {
    const response = await $fetch<ApiSingleConfinedSpaceResponse>(basePath.value, {
      method: 'POST',
      body: payload,
    })
    return response.data
  }

  const updateConfinedSpace = async (id: string, payload: UpdateConfinedSpacePayload) => {
    const response = await $fetch<ApiSingleConfinedSpaceResponse>(`${basePath.value}/${id}`, {
      method: 'PUT',
      body: payload,
    })
    return response.data
  }

  const deleteConfinedSpace = (id: string) => {
    return $fetch<ApiDeleteResponse>(`${basePath.value}/${id}`, {
      method: 'DELETE',
    })
  }

  return {
    getConfinedSpaces,
    getConfinedSpaceById,
    createConfinedSpace,
    updateConfinedSpace,
    deleteConfinedSpace,
  }
}
