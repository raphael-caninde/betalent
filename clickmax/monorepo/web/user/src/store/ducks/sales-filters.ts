import { proxy } from 'valtio'

type Filters = typeof state.filters

interface SalesFiltersState {
  filters: {
    page: number
    perPage: number
    selectedOrder: {
      name: string
      createdAt: string
      amount: string
      value: string
    }
    column: string[]
    order: string[]
    projectId: string[]
    selectedFilters: string[]
    refetch: boolean
    columns: any[]
    emptyEmail: boolean
    emptyTelephone: boolean
    range?: 'all' | 'month' | 'twoWeeks' | 'oneWeek' | 'today' | 'yesterday'
    client?: string
    productId?: string
    status?:
      | 'all'
      | 'pending'
      | 'paid'
      | 'canceled'
      | 'refunded'
      | 'chargedBack'
      | 'dispute'
      | 'failed'
      | undefined
  }
}

const state = proxy<SalesFiltersState>({
  filters: {
    page: 1,
    perPage: 10,
    selectedOrder: {
      name: '',
      createdAt: '',
      amount: '',
      value: '',
    },
    column: [],
    order: [],
    selectedFilters: [],
    refetch: false,
    projectId: [],
    columns: [],
    emptyEmail: true,
    emptyTelephone: true,
    range: undefined,
    client: undefined,
    productId: undefined,
    status: 'all',
  },
})

export const salesFiltersActions = proxy({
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

  setPagination: (page: number) => {
    state.filters.page = page
  },

  setPerPage: (perPage: number) => {
    state.filters.perPage = perPage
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

  setFilter: <K extends keyof Filters>(
    key: K,
    data: Filters[K] extends (infer U)[] ? U : string | number,
  ) => {
    if (state.filters[key] !== data) {
      state.filters[key] = data as Filters[K]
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

  setColumns: (columns: any[]) => {
    state.filters.columns = columns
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

  toggleColumnVisibility: (columnId: string, isVisible: boolean) => {
    state.filters.columns = state.filters.columns.map((column) =>
      String(column.id) === String(columnId) ? { ...column, visible: isVisible } : column,
    )
  },
})

export { state as salesFiltersStore }
