import type {
  ApiSingleServiceOrderResponse,
  CreateServiceOrderPayload,
  ApiCreateServiceOrderResponse,
  AnswerQuestionPayload,
  ApiSuccessResponse,
  CreateSignaturePayload,
  ApiCreateSignatureResponse,
  RejectStepPayload,
  AddEquipmentPayload,
  CreateObservationPayload,
  ApiCreateObservationResponse,
  ApiServiceOrderConfinedSpaceResponse,
  PermitConfinedSpace,
  AddEmployeesToServiceOrderPayload,
  ApiServiceOrderQuestionsResponse,
  RemoveEmployeesPayload,
  ServiceOrder,
  RevalidatePayload,
  UpdateServiceOrderPayload,
  UpdateAnswerQuestionPayload,
} from '~/types/service-order'
import { useRoute } from 'vue-router'
import { computed } from 'vue'
import type { ApiServiceOrderStatsResponse, ServiceOrderStats } from '~/types/service-order-stats'

interface ServiceOrderFilters {
  start?: string
  end?: string
  status?: string
  level?: string
  type?: string
  classification?: string
  os?: string
  area?: string
  responsible?: string
  step?: string
  companies?: string[]
}

export function useServiceOrdersApi() {
  const route = useRoute()
  const slug = computed(() => route.params.workspace as string)
  const basePath = computed(() => `/api/${slug.value}/service-orders`)

  const getServiceOrders = (filters?: Ref<ServiceOrderFilters>) => {
    const internalFilters = filters ?? ref({})
    const asyncDataKey = computed(() => `service-orders-list-${slug.value}-${JSON.stringify(internalFilters.value)}`)
    return useAsyncData(
      asyncDataKey.value,
      () => {
        if (!basePath.value || !slug.value) {
          return Promise.resolve({ data: [], total: 0, page: 1, limit: 10, totalPages: 0 })
        }
        return $fetch<{
          data: ServiceOrder[]
          total: number
          page: number
          limit: number
          totalPages: number
        }>(basePath.value, {
          query: internalFilters.value,
        })
      },
      {
        lazy: false,
        default: () => ({ data: [], total: 0, page: 1, limit: 10, totalPages: 0 }),
        immediate: false,
        watch: [basePath, internalFilters],
      },
    )
  }

  const getStatsServiceOrders = (filters: Ref<ServiceOrderFilters>) => {
    const basePathStats = computed(() => `/api/${slug.value}/dashboard`)
    const asyncDataKey = computed(() => `service-orders-stats-${slug.value}-${JSON.stringify(filters.value)}`)

    return useAsyncData(
      asyncDataKey.value,
      () => {
        if (!basePathStats.value || !slug.value) {
          return Promise.resolve(null)
        }
        return $fetch<ApiServiceOrderStatsResponse>(basePathStats.value, {
          query: filters.value,
        })
      },
      {
        transform: (response) => (response ? response.data : null),
        lazy: false,
        default: () => null as ServiceOrderStats | null,
        immediate: false,
        watch: [basePathStats, filters],
      },
    )
  }

  const getServiceOrderById = (id: Ref<string>) => {
    const URL = computed(() => `${basePath.value}/${id.value}`)

    const asyncDataKey = computed(() => `service-order-${id.value}`)

    return useAsyncData(
      asyncDataKey,
      () => {
        if (!basePath.value || !slug.value || !id.value) {
          return Promise.resolve(null)
        }
        return $fetch<ApiSingleServiceOrderResponse>(URL.value)
      },
      {
        transform: (response) => (response ? response.data : null),
        lazy: true,
        watch: [id],
      },
    )
  }

  const updateServiceOrder = (serviceOrderId: string, payload: UpdateServiceOrderPayload) => {
    const URL = `${basePath.value}/${serviceOrderId}`

    if (!basePath.value || !slug.value) {
      throw new Error('Workspace não definido. Não é possível atualizar a Ordem de Serviço.')
    }

    return $fetch<ApiSuccessResponse>(URL, {
      method: 'PUT',
      body: payload,
    })
  }

  const getServiceOrderQuestion = (id: Ref<string>) => {
    const URL = computed(() => `${basePath.value}/${id.value}/questions`)
    const asyncDataKey = computed(() => `service-order-questions-${id.value}`)

    return useAsyncData(
      asyncDataKey,
      () => {
        if (!basePath.value || !slug.value || !id.value) {
          return Promise.resolve(null)
        }
        return $fetch<ApiServiceOrderQuestionsResponse>(URL.value)
      },
      {
        transform: (response) => (response ? response.data : null),
        lazy: true,
        immediate: false,
      },
    )
  }

  const removeEmployeeServiceOrder = async (payload: RemoveEmployeesPayload) => {
    const URL = `/api/${slug.value}/service-orders/teams/remove`
    if (!basePath.value || !slug.value) {
      throw new Error('Workspace não definido. Não é possível remover o colaborador da Ordem de Serviço.')
    }
    return await $fetch<ApiSuccessResponse>(URL, {
      method: 'POST',
      body: payload,
    })
  }

  const getConfinedSpaceServiceOrderById = (id: string) => {
    const URL = computed(() => `/api/${slug.value}/service-orders/confined-spaces/${id}`)

    return useAsyncData(
      `confined-space-service-order-${id}`,
      () => {
        if (!slug.value || !id) {
          return Promise.resolve(null)
        }
        return $fetch<ApiServiceOrderConfinedSpaceResponse>(URL.value)
      },
      {
        transform: (response) => (response ? response.data : null),
        lazy: true,
        immediate: true,
      },
    )
  }

  const createServiceOrder = async (payload: CreateServiceOrderPayload) => {
    if (!basePath.value || !slug.value) {
      throw new Error('Workspace não definido. Não é possível criar a Ordem de Serviço.')
    }
    return await $fetch<ApiCreateServiceOrderResponse>(basePath.value, {
      method: 'POST',
      body: payload,
    })
  }

  const answerServiceOrderQuestions = (payload: AnswerQuestionPayload) => {
    const URL = `${basePath.value}/questions/answer`

    if (!basePath.value || !slug.value) {
      throw new Error('Workspace não definido. Não é possível registrar as respostas.')
    }

    return $fetch<ApiSuccessResponse>(URL, {
      method: 'POST',
      body: payload,
    })
  }

  const updateAnswerServiceOrderQuestions = (payload: UpdateAnswerQuestionPayload) => {
    const URL = `${basePath.value}/questions/answer`

    if (!basePath.value || !slug.value) {
      throw new Error('Workspace não definido. Não é possível registrar as respostas.')
    }

    return $fetch<ApiSuccessResponse>(URL, {
      method: 'PUT',
      body: payload,
    })
  }

  const createSignature = async (payload: CreateSignaturePayload) => {
    const URL = `${basePath.value}/signatures`

    if (!basePath.value || !slug.value) {
      throw new Error('Workspace não definido. Não é possível registrar a assinatura.')
    }

    const response = await $fetch<ApiCreateSignatureResponse>(URL, {
      method: 'POST',
      body: payload,
    })
    return response.data
  }

  const rejectServiceOrderStep = (payload: RejectStepPayload) => {
    const URL = `${basePath.value}/step/reject`

    if (!basePath.value || !slug.value) {
      throw new Error('Workspace não definido. Não é possível rejeitar a etapa.')
    }

    return $fetch<ApiSuccessResponse>(URL, {
      method: 'POST',
      body: payload,
    })
  }

  const addEquipmentToServiceOrder = (payload: AddEquipmentPayload) => {
    const URL = `${basePath.value}/equipments`

    if (!basePath.value || !slug.value) {
      throw new Error('Workspace não definido. Não é possível adicionar equipamentos.')
    }

    return $fetch<ApiSuccessResponse>(URL, {
      method: 'POST',
      body: payload,
    })
  }

  const removeEquipamentToServiceOrder = (serviceOrderEquipmentId: string) => {
    const URL = `${basePath.value}/equipments/${serviceOrderEquipmentId}`

    if (!basePath.value || !slug.value) {
      throw new Error('Workspace não definido. Não é possível remover o equipamento.')
    }

    return $fetch<ApiSuccessResponse>(URL, {
      method: 'DELETE',
    })
  }

  const addEmployeesToServiceOrder = (payload: AddEmployeesToServiceOrderPayload) => {
    const URL = `${basePath.value}/teams`

    if (!basePath.value || !slug.value) {
      throw new Error('Workspace não definido. Não é possível adicionar equipamentos.')
    }

    return $fetch<ApiSuccessResponse>(URL, {
      method: 'POST',
      body: payload,
    })
  }

  const addObservation = async (payload: CreateObservationPayload) => {
    const URL = `${basePath.value}/observations`

    if (!basePath.value || !slug.value) {
      throw new Error('Workspace não definido. Não é possível adicionar a observação.')
    }

    const response = await $fetch<ApiCreateObservationResponse>(URL, {
      method: 'POST',
      body: payload,
    })
    return response.data
  }

  const duplicateBaixaSection = (serviceOrderId: string) => {
    const URL = `${basePath.value}/${serviceOrderId}/duplicate-baixa`

    return $fetch<ApiSuccessResponse>(URL, {
      method: 'POST',
    })
  }

  const getConfinedSpacePermit = (serviceOrderId: string, payload: PermitConfinedSpace) => {
    const plainPayload = JSON.parse(JSON.stringify(payload))

    return useAsyncData(`confined-space-permit-${serviceOrderId}-${Date.now()}`, () => {
      const URL = `/api/${slug.value}/service-orders/confined-spaces/${serviceOrderId}`

      if (!slug.value || !serviceOrderId) {
        return Promise.resolve(null)
      }

      return $fetch<ApiSuccessResponse>(URL, {
        method: 'PUT',
        body: plainPayload,
      })
    })
  }

  const revalidateServiceOrder = (payload: RevalidatePayload) => {
    const URL = `${basePath.value}/revalidates`
    return $fetch<ApiSuccessResponse>(URL, {
      method: 'POST',
      body: payload,
    })
  }

  return {
    getConfinedSpaceServiceOrderById,
    getServiceOrderQuestion,
    addEmployeesToServiceOrder,
    removeEquipamentToServiceOrder,
    updateServiceOrder,
    getStatsServiceOrders,
    getServiceOrders,
    getServiceOrderById,
    createServiceOrder,
    answerServiceOrderQuestions,
    createSignature,
    rejectServiceOrderStep,
    addEquipmentToServiceOrder,
    revalidateServiceOrder,
    addObservation,
    duplicateBaixaSection,
    getConfinedSpacePermit,
    removeEmployeeServiceOrder,
    updateAnswerServiceOrderQuestions,
  }
}
