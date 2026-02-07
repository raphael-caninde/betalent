import { proxy } from 'valtio'

type Filters = typeof state.filters

interface LeadsFiltersState {
  filters: {
    page: number
    perPage: number
    selectedOrder: {
      name: string | undefined
      createdAt: string | undefined
    }
    column: string[]
    order: string[]
    projectId: string[]
    selectedFilters: string[]
    refetch: boolean
    columns: any[]
    kanbanColumns: string[]
    kanbanPage: number
    kanbanPerPage: number
    emptyEmail: boolean
    emptyTelephone: boolean
  }
}

const state = proxy<LeadsFiltersState>({
  filters: {
    page: 1,
    perPage: 10,
    selectedOrder: {
      name: undefined,
      createdAt: undefined,
    },
    column: [],
    order: [],
    projectId: [],
    selectedFilters: [],
    refetch: false,
    columns: [],
    kanbanColumns: ['name', 'email'],
    kanbanPage: 1,
    kanbanPerPage: 10,
    emptyEmail: true,
    emptyTelephone: true,
  },
})

export const leadsFiltersActions = proxy({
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

  newSetOrder: (columnItem: string) => {
    const isExists = state.filters.column.includes(columnItem)

    if (isExists) {
      state.filters.order = [state.filters.order[0] === 'asc' ? 'desc' : 'asc']
    } else {
      state.filters.column = [columnItem]
      state.filters.order = ['desc']
    }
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

  toggleColumnVisibility: (columnId: string, isVisible: boolean) => {
    state.filters.columns = state.filters.columns.map((column) =>
      String(column.id) === String(columnId) ? { ...column, visible: isVisible } : column,
    )
  },

  refetch: (refetch: boolean) => {
    state.filters.refetch = refetch
  },
})

export { state as leadsFiltersStore }
