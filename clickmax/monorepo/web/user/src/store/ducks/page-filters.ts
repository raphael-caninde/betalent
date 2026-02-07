import { cloneDeep } from 'lodash'
import { proxy } from 'valtio'

interface FiltersState {
  page: number
  perPage: number
  selectedOrder: {
    name: string
    [key: string]: string
  }
  column: string[]
  order: string[]
  funnelId: string[]
  type: string[]
  selectedFilters: string[]
}

interface State {
  filters: FiltersState
}

const initialState: State = {
  filters: {
    page: 1,
    perPage: 10,
    selectedOrder: {
      name: '',
    },
    column: [],
    order: [],
    funnelId: [],
    type: [],
    selectedFilters: [],
  },
}

const state = proxy(initialState)

export const pageFiltersActions = {
  set: <K extends keyof FiltersState>(
    key: K,
    data: FiltersState[K] extends (infer U)[] ? U : never,
  ) => {
    if (Array.isArray(state.filters[key])) {
      state.filters[key] = [...state.filters[key], data] as FiltersState[K]
    } else {
      throw new Error(`Key ${String(key)} is not an array.`)
    }
  },

  setAll: <K extends keyof FiltersState>(key: K, data: string[]) => {
    // @ts-expect-error
    state.filters[key] = data as string[]
  },

  setPagination: (page: number) => {
    state.filters.page = page
  },

  setPerPage: (perPage: number) => {
    state.filters.perPage = perPage
  },

  setSelected: <K extends keyof FiltersState>(
    key: K,
    data: FiltersState[K] extends (infer U)[] ? U : never,
  ) => {
    if (
      Array.isArray(state.filters[key]) &&
      !(state.filters[key] as string[]).includes(data as string)
    ) {
      state.filters[key] = [...state.filters[key], data] as FiltersState[K]
    }
  },

  remove: <K extends keyof FiltersState>(
    key: K,
    data: FiltersState[K] extends (infer U)[] ? U : never,
  ) => {
    if (Array.isArray(state.filters[key])) {
      state.filters[key] = state.filters[key].filter((item) => item !== data) as FiltersState[K]
    } else {
      throw new Error(`Key ${String(key)} is not an array.`)
    }
  },

  setOrder: (columnItem: string, orderItem: string) => {
    const index = state.filters.column.indexOf(columnItem)

    state.filters.selectedOrder[columnItem] = orderItem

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
      state.filters.order = [state.filters.order[0] === 'ASC' ? 'DESC' : 'ASC']
    } else {
      state.filters.column = [columnItem]
      state.filters.order = ['DESC']
    }
  },

  removeOrder: (columnItem: string) => {
    const index = state.filters.column.indexOf(columnItem)

    state.filters.selectedOrder[columnItem] = ''
    if (index !== -1) {
      state.filters.column.splice(index, 1)
      state.filters.order.splice(index, 1)
    }
  },

  resetSingleFilter: <K extends keyof FiltersState>(key: K) => {
    state.filters[key] = cloneDeep(initialState.filters[key])
  },

  reset: () => {
    const resetObj = cloneDeep(initialState)

    for (const key of Object.keys(resetObj)) {
      state[key as keyof State] = resetObj[key as keyof State]
    }
  },
}

export { state as pageFiltersStore }
