import { proxy } from 'valtio'

interface WebhookFiltersState {
  filters: {
    page: number
    perPage: number
    selectedOrder: {
      name: string
      created_at: string
    }
    column: string[]
    order: string[]
    type: string[]
    platform: string[]
    status: string[]
    selectedFilters: string[]
    refetch: boolean
  }
}

const initialState: WebhookFiltersState = {
  filters: {
    page: 1,
    perPage: 10,
    selectedOrder: {
      name: '',
      created_at: '',
    },
    column: [],
    order: [],
    type: [],
    platform: [],
    status: [],
    selectedFilters: [],
    refetch: false,
  },
}

export const webhookFiltersStore = proxy<WebhookFiltersState>(initialState)

type Filters = typeof webhookFiltersStore.filters

export const webhookFiltersActions = {
  set: <K extends keyof Filters>(
    key: K,
    data: K extends 'refetch' ? boolean : Filters[K] extends (infer U)[] ? U : never,
  ) => {
    if (key === 'refetch') {
      webhookFiltersStore.filters[key] = data as Filters[K]
      return
    }

    if (Array.isArray(webhookFiltersStore.filters[key])) {
      webhookFiltersStore.filters[key] = [...webhookFiltersStore.filters[key], data] as Filters[K]
    } else {
      throw new Error(`Key ${String(key)} is not an array.`)
    }
  },

  setPagination: (page: number) => {
    webhookFiltersStore.filters.page = page
  },

  setPerPage: (perPage: number) => {
    webhookFiltersStore.filters.perPage = perPage
  },

  setSelected: <K extends keyof Filters>(
    key: K,
    data: Filters[K] extends (infer U)[] ? U : never,
  ) => {
    if (
      Array.isArray(webhookFiltersStore.filters[key]) &&
      !(webhookFiltersStore.filters[key] as string[]).includes(data as string)
    ) {
      webhookFiltersStore.filters[key] = [...webhookFiltersStore.filters[key], data] as Filters[K]
    } else {
      throw new Error(`Key ${String(key)} is not an array or data already exists.`)
    }
  },

  remove: <K extends keyof Filters>(
    key: K,
    data: Filters[K] extends (infer U)[] ? U : never,
    isRefetch = false,
  ) => {
    if (isRefetch) {
      webhookFiltersStore.filters.refetch = true
    }

    if (Array.isArray(webhookFiltersStore.filters[key])) {
      webhookFiltersStore.filters[key] = webhookFiltersStore.filters[key].filter(
        (item) => item !== data,
      ) as Filters[K]
    } else {
      throw new Error(`Key ${String(key)} is not an array.`)
    }
  },

  setOrder: (columnItem: string, orderItem: string) => {
    const index = webhookFiltersStore.filters.column.indexOf(columnItem)

    webhookFiltersStore.filters.selectedOrder[
      columnItem as keyof typeof webhookFiltersStore.filters.selectedOrder
    ] = orderItem

    if (index !== -1) {
      webhookFiltersStore.filters.column.splice(index, 1)
      webhookFiltersStore.filters.order.splice(index, 1)
    }

    webhookFiltersStore.filters.column.push(columnItem)
    webhookFiltersStore.filters.order.push(orderItem)
  },

  removeOrder: (columnItem: string) => {
    const index = webhookFiltersStore.filters.column.indexOf(columnItem)

    if (index !== -1) {
      webhookFiltersStore.filters.selectedOrder[
        columnItem as keyof typeof webhookFiltersStore.filters.selectedOrder
      ] = ''
      webhookFiltersStore.filters.column.splice(index, 1)
      webhookFiltersStore.filters.order.splice(index, 1)
    }
  },

  resetSingleFilter: <K extends keyof Filters>(key: K) => {
    webhookFiltersStore.filters[key] = initialState.filters[key]
  },

  reset: () => {
    Object.assign(webhookFiltersStore.filters, initialState.filters)
  },
}
