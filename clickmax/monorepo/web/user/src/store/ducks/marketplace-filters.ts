import { proxy } from 'valtio'

type Filters = typeof state.filters

interface MarketplaceFiltersState {
  filters: {
    page: number
    perPage: number
    range: string
    productId: number | null
    status: string
    client: string | null
    selectedOrder: {
      name: string
      createdAt: string
      amount: string
    }
    column: string[]
    order: string[]
    selectedFilters: string[]
    refetch: boolean
  }
}

const state = proxy<MarketplaceFiltersState>({
  filters: {
    page: 1,
    perPage: 10,
    range: 'month',
    productId: null,
    status: 'all',
    client: null,
    selectedOrder: {
      name: '',
      createdAt: '',
      amount: '',
    },
    column: [],
    order: [],
    selectedFilters: [],
    refetch: false,
  },
})

export const marketplaceFiltersActions = proxy({
  set: <K extends keyof Filters>(
    key: K,
    data: K extends 'refetch' ? boolean : Filters[K] extends (infer U)[] ? U : never,
  ) => {
    if (key === 'refetch') {
      state.filters[key] = data as Filters[K]
      return
    }

    if (Array.isArray(state.filters[key])) {
      state.filters[key] = [...state.filters[key], data] as Filters[K]
    } else {
      throw new Error(`Key ${String(key)} is not an array.`)
    }
  },

  setPagination: <K extends keyof Filters>(key: K, data: Filters[K]) => {
    state.filters[key] = data
  },

  setPerPage: (page: number) => {
    state.filters.perPage = page
  },

  setSelected: <K extends keyof Filters>(
    key: K,
    data: Filters[K] extends (infer U)[] ? U : never,
  ) => {
    if (
      Array.isArray(state.filters[key]) &&
      !(state.filters[key] as string[]).includes(data as string)
    ) {
      state.filters[key] = [...state.filters[key], data] as Filters[K]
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
      state.filters.refetch = true
    }

    if (Array.isArray(state.filters[key])) {
      state.filters[key] = state.filters[key].filter((item) => item !== data) as Filters[K]
    } else {
      throw new Error(`Key ${String(key)} is not an array.`)
    }
  },

  setOrder: (columnItem: string, orderItem: string) => {
    const index = state.filters.column.indexOf(columnItem)

    state.filters.selectedOrder[columnItem as keyof typeof state.filters.selectedOrder] = orderItem

    if (index !== -1) {
      state.filters.column.splice(index, 1)
      state.filters.order.splice(index, 1)
    }

    state.filters.column.push(columnItem)
    state.filters.order.push(orderItem)
  },

  removeOrder: (columnItem: string) => {
    const index = state.filters.column.indexOf(columnItem)

    if (index !== -1) {
      state.filters.selectedOrder[columnItem as keyof typeof state.filters.selectedOrder] = ''
      state.filters.column.splice(index, 1)
      state.filters.order.splice(index, 1)
    }
  },

  resetSingleFilter: <K extends keyof Filters>(key: K) => {
    const resetValue = state.filters[key]
    state.filters[key] = resetValue
  },

  reset: () => {
    const resetObj = { ...state }

    for (const key of Object.keys(resetObj)) {
      state[key as keyof typeof state] = resetObj[key as keyof typeof state]
    }
  },
})

export { state as marketplaceFiltersStore }
