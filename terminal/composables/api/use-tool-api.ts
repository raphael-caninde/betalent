import type {
  ApiToolsListResponse,
  ApiSingleToolResponse,
  ApiDeleteResponse,
  CreateToolPayload,
  UpdateToolPayload,
} from '~/types/tool'

export function useToolApi() {
  const route = useRoute()
  const slug = computed(() => route.params.workspace as string)
  const basePath = computed(() => `/api/${slug.value}/equipments`)

  const getTools = () => {
    return useAsyncData(
      `tools-list-${slug.value}`,
      () => {
        if (!basePath.value) return Promise.resolve({ data: [], statusCode: 200 })
        return $fetch<ApiToolsListResponse>(basePath.value)
      },
      {
        transform: (response) => response.data,
        lazy: false,
        default: () => [],
        immediate: true,
        watch: [basePath],
      },
    )
  }

  const getToolById = (id: string) => {
    return useAsyncData(`tool-${id}`, () => $fetch<ApiSingleToolResponse>(`${basePath.value}/${id}`), {
      transform: (response) => response.data,
      lazy: true,
      immediate: false,
    })
  }

  const createTool = (payload: CreateToolPayload) => {
    return $fetch<ApiSingleToolResponse>(basePath.value, {
      method: 'POST',
      body: payload,
    })
  }

  const createToolsLote = (payload: CreateToolPayload[]) => {
    return $fetch<ApiToolsListResponse>(`${basePath.value}/lote`, {
      method: 'POST',
      body: { equipments: payload },
    })
  }

  const updateTool = (id: string, payload: UpdateToolPayload) => {
    return $fetch<ApiSingleToolResponse>(`${basePath.value}/${id}`, {
      method: 'PUT',
      body: payload,
    })
  }

  const deleteTool = (id: string) => {
    return $fetch<ApiDeleteResponse>(`${basePath.value}/${id}`, {
      method: 'DELETE',
    })
  }

  return {
    getTools,
    getToolById,
    createTool,
    updateTool,
    deleteTool,
    createToolsLote,
  }
}
