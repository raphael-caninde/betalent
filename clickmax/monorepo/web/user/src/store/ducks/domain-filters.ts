import { proxy } from 'valtio'

type Filters = typeof state.filters

interface DomainFiltersState {
  filters: {
    page: number
    perPage: number
    range: string
    productId: number | null
    status: string[] | undefined
    client: string | null
    selectedOrder: {
      name: string
      created_at: string
    }
    projectId: string[] | undefined
    origin: string[] | undefined
    column: string[] | undefined
    order: string[] | undefined
    selectedFilters: string[]
    refetch: boolean
  }
}

const state = proxy<DomainFiltersState>({
  filters: {
    page: 1,
    perPage: 10,
    selectedOrder: {
      name: '',
      created_at: '',
    },
    column: undefined,
    order: undefined,
    projectId: undefined,
    origin: undefined,
    status: undefined,
    selectedFilters: [],
    refetch: false,
    range: '',
    productId: null,
    client: null,
  },
})

export const domainFiltersActions = proxy({
  set: <K extends keyof Filters>(
    key: K,
    data: K extends 'refetch' ? boolean : Filters[K] extends (infer U)[] ? U : string,
  ) => {
    if (key === 'refetch') {
      state.filters[key] = data as Filters[K]
      return
    }

    if (state.filters[key] === undefined) {
      state.filters[key] = [data] as Filters[K]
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
    const current = Array.from(state.filters[key] as string[])
    const exists = current.includes(data as string)

    state.filters[key] = exists
      ? (current.filter((item) => item !== data) as Filters[K])
      : ([...current, data] as Filters[K])
  },

  remove: <K extends keyof Filters>(key: K, isRefetch = false) => {
    if (isRefetch) {
      state.filters.refetch = true
    }

    if (state.filters[key]) {
      state.filters[key] = undefined as Filters[K]
      state.filters.selectedFilters = state.filters.selectedFilters.filter((item) => item !== key)
    }
  },

  removeItem: <K extends keyof Filters>(
    key: K,
    data: Filters[K] extends (infer U)[] ? U : string,
  ) => {
    const current = state.filters[key]
    if (Array.isArray(current)) {
      state.filters[key] = current.filter((item: string) => item !== data) as Filters[K]
      if ((state.filters[key] as string[]).length === 0) {
        state.filters.selectedFilters = state.filters.selectedFilters.filter((item) => item !== key)
      }
    }

    if (Array.isArray(state.filters[key]) && state.filters[key].length === 0) {
      state.filters[key] = undefined as Filters[K]
    }

    state.filters.refetch = true
  },

  setOrder: (columnItem: string, orderItem: string) => {
    if (!state.filters.column) state.filters.column = []
    if (!state.filters.order) state.filters.order = []

    const index = state.filters.column.indexOf(columnItem)
    if (index !== -1) {
      state.filters.column.splice(index, 1)
      state.filters.order.splice(index, 1)
    }

    state.filters.column.unshift(columnItem)
    state.filters.order.unshift(orderItem)

    state.filters.selectedOrder[columnItem as keyof typeof state.filters.selectedOrder] = orderItem

    state.filters.column = state.filters.column.filter((col, idx, arr) => arr.indexOf(col) === idx)
    state.filters.order = state.filters.order.slice(0, state.filters.column.length)

    state.filters.refetch = true
  },

  removeOrder: (columnItem: string) => {
    const index = state.filters.column?.indexOf(columnItem) ?? -1

    if (index !== -1) {
      state.filters.selectedOrder[columnItem as keyof typeof state.filters.selectedOrder] = ''
      state.filters.column?.splice(index, 1)
      state.filters.order?.splice(index, 1)
      state.filters.refetch = true
    }
  },

  resetSingleFilter: <K extends keyof Filters>(key: K) => {
    const resetValue = {
      page: 1,
      perPage: 10,
      selectedOrder: {
        name: '',
        created_at: '',
      },
      column: undefined,
      order: undefined,
      projectId: undefined,
      origin: undefined,
      status: undefined,
      selectedFilters: [],
      refetch: false,
      range: '',
      productId: null,
      client: null,
    }
    state.filters[key] = resetValue[key]
  },

  reset: () => {
    const resetObj = { ...state }

    for (const key of Object.keys(resetObj)) {
      state[key as keyof typeof state] = resetObj[key as keyof typeof state]
    }
  },
})

export { state as domainFiltersStore }
