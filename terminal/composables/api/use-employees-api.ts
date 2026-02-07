import type {
  ApiSingleEmployeeResponse,
  ApiCreateEmployeeResponse,
  ApiDeleteResponse,
  CreateEmployeePayload,
  UpdateEmployeePayload,
  Employee,
} from '~/types/employee'
import { useRoute } from 'vue-router'
import { computed } from 'vue'

interface EmployeeFilters {
  name?: string
  email?: string
  page?: number
  limit?: number
}

export function useEmployeesApi() {
  const route = useRoute()
  const slug = computed(() => route.params.workspace as string)
  const basePath = computed(() => `/api/${slug.value}/employees`)

  const getEmployees = (filters?: Ref<EmployeeFilters>) => {
    const internalFilters = filters ?? ref({})
    const asyncDataKey = computed(() => `employees-list-${JSON.stringify(internalFilters.value)}`)

    return useAsyncData(
      asyncDataKey,
      () =>
        $fetch<{
          data: Employee[]
          total: number
          page: number
          limit: number
          totalPages: number
        }>(basePath.value, { query: internalFilters.value }),
      {
        lazy: false,
        default: () => ({ data: [], total: 0, page: 1, limit: 10, totalPages: 0 }),
        immediate: true,
        watch: [internalFilters],
      },
    )
  }

  const getEmployeeById = (id: string) => {
    return useAsyncData(`employee-${id}`, () => $fetch<ApiSingleEmployeeResponse>(`${basePath.value}/${id}`), {
      transform: (response) => response.data,
      lazy: true,
      immediate: false,
    })
  }

  const createEmployee = async (payload: CreateEmployeePayload) => {
    const response = await $fetch<ApiCreateEmployeeResponse>(basePath.value, {
      method: 'POST',
      body: payload,
    })
    return response.data.employee
  }

  const updateEmployee = async (id: string, payload: UpdateEmployeePayload) => {
    const response = await $fetch<ApiSingleEmployeeResponse>(`${basePath.value}/${id}`, {
      method: 'PUT',
      body: payload,
    })
    return response.data
  }

  const deleteEmployee = (id: string) => {
    return $fetch<ApiDeleteResponse>(`${basePath.value}/${id}`, {
      method: 'DELETE',
    })
  }

  return {
    getEmployees,
    getEmployeeById,
    createEmployee,
    updateEmployee,
    deleteEmployee,
  }
}
