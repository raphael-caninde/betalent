import { toast } from 'vue-sonner'
import type { GetWorkspacesResponse } from '~/types/workspace'

export function useWorkspacesApi() {
  const getWorkspaces = (options = {}) => {
    return useFetch<GetWorkspacesResponse>('/api/workspaces', {
      lazy: true,
      ...options,
    })
  }

  const postWorkspace = async (formData: any) => {
    try {
      return await $fetch('/api/workspaces', {
        method: 'POST',
        body: formData,
      })
    } catch (e) {
      toast.error(`Erro ao criar o Workspace: ${e}`)
    }
  }

  const getUsersWorkspaces = () => {
    return useAsyncData(
      'users-worspaces',
      () => {
        return $fetch<GetWorkspacesResponse>('/api/users/workspaces')
      },
      {
        transform: (response) => (response ? response.data : null),
        lazy: false,
        default: () => ({ data: [], statusCode: 200 }),
        immediate: true,
      },
    )
  }

  return {
    getWorkspaces,
    postWorkspace,
    getUsersWorkspaces,
  }
}
