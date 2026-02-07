import type { ApiRolesListResponse } from '~/types/role'

export function useRoleApi() {
  const basePath = '/api/roles'

  const getRoles = () => {
    return useAsyncData('roles-list', () => $fetch<ApiRolesListResponse>(basePath), {
      transform: (response) => response.data,
      lazy: true,
      default: () => [],
      immediate: true,
    })
  }

  return {
    getRoles,
  }
}
