import type { Ref } from 'vue'
import { useRoute } from 'vue-router'
import { computed } from 'vue'

import type { ApiDeleteResponse, ApiSingleUserResponse, CreateUserPayload, UpdateUserPayload, User } from '~/types/user'

interface UsersFilters {
  name?: string
  email?: string
  page?: number
  limit?: number
}

export function useUserApi() {
  const route = useRoute()
  const slug = computed(() => route.params.workspace as string)
  const basePath = '/api/users'

  const getUsers = (filters?: Ref<UsersFilters>) => {
    const internalFilters = filters ?? ref({})
    const asyncDataKey = computed(() => `users-list-${JSON.stringify(internalFilters.value)}`)

    return useAsyncData(
      asyncDataKey,
      () =>
        $fetch<{
          data: User[]
          total: number
          page: number
          limit: number
          totalPages: number
        }>(`${basePath}`, { query: { ...internalFilters.value, slug: slug.value } }),
      {
        lazy: true,
        immediate: true,
        default: () => ({ data: [], total: 0, page: 1, limit: 10, totalPages: 0 }),
        watch: [internalFilters],
      },
    )
  }

  const getUserById = (id: Ref<string>) => {
    const key = computed(() => `user-${id.value}`)
    return useAsyncData(
      key,
      () => {
        if (!id.value) {
          return Promise.resolve(null)
        }
        return $fetch<ApiSingleUserResponse>(`${basePath}/${id.value}`)
      },
      {
        transform: (response) => (response ? response.data : null),
        lazy: true,
        watch: [id],
      },
    )
  }

  const createUser = (payload: CreateUserPayload) => {
    return $fetch<User>(`/api/${slug.value}/employees`, {
      method: 'POST',
      body: payload,
    })
  }

  const updateUser = (id: string, payload: UpdateUserPayload) => {
    return $fetch<ApiSingleUserResponse>(`${basePath}/${id}`, {
      method: 'PUT',
      body: payload,
    })
  }

  const deleteUser = (id: string) => {
    return $fetch<ApiDeleteResponse>(`${basePath}/${id}`, {
      method: 'DELETE',
    })
  }

  return {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
  }
}
