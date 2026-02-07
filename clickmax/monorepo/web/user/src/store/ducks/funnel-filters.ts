import { cloneDeep } from 'lodash'
import { proxy } from 'valtio'

interface FiltersState {
  page: number
  perPage: number
  name: string
  selectedOrder: {
    name: string
    created_at: string
    [key: string]: string
  }
  column: string[]
  order: string[]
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
    name: '',
    selectedOrder: {
      name: '',
      created_at: '',
    },
    column: [],
    order: [],
    type: [],
    selectedFilters: [],
  },
}

const state = proxy(initialState)

export const funnelFiltersActions = {
  set: <K extends keyof FiltersState>(
    key: K,
    data: FiltersState[K] extends (infer U)[] ? U : never,
  ) => {
    if (Array.isArray(state.filters[key])) {
      state.filters[key] = [
        ...(state.filters[key] as unknown[]),
        data,
      ] as unknown as FiltersState[K]

      const keyString = key as string
      if (!state.filters.selectedFilters.includes(keyString)) {
        state.filters.selectedFilters.push(keyString)
      }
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

  setName: (name: string) => {
    state.filters.name = name
  },

  setSelected: <K extends keyof FiltersState>(
    key: K,
    data: FiltersState[K] extends (infer U)[] ? U : never,
  ) => {
    if (
      Array.isArray(state.filters[key]) &&
      !(state.filters[key] as Array<unknown>).includes(data)
    ) {
      state.filters[key] = [...(state.filters[key] as Array<unknown>), data] as FiltersState[K]
    }
  },

  remove: <K extends keyof FiltersState>(
    key: K,
    data: FiltersState[K] extends (infer U)[] ? U : never,
  ) => {
    if (Array.isArray(state.filters[key])) {
      state.filters[key] = (state.filters[key] as Array<unknown>).filter(
        (item) => item !== data,
      ) as FiltersState[K]

      const keyString = key as string
      if ((state.filters[key] as Array<unknown>).length === 0) {
        state.filters.selectedFilters = state.filters.selectedFilters.filter(
          (item) => item !== keyString,
        )
      }
    } else {
      throw new Error(`Key ${String(key)} is not an array.`)
    }
  },

  setOrder: (columnItem: string, orderItem: string) => {
    state.filters.column = []
    state.filters.order = []
    state.filters.selectedOrder.name = ''
    state.filters.selectedOrder.created_at = ''

    state.filters.selectedOrder[columnItem] = orderItem
    state.filters.column.push(columnItem)
    state.filters.order.push(orderItem)
  },

  removeOrder: (columnItem: string) => {
    const index = state.filters.column.indexOf(columnItem)

    state.filters.selectedOrder[columnItem] = ''
    if (index !== -1) {
      state.filters.column.splice(index, 1)
      state.filters.order.splice(index, 1)
    }
  },

  setAll: <K extends keyof FiltersState>(key: K, data: string[]) => {
    state.filters[key] = data as unknown as FiltersState[K]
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

export { state as funnelFiltersStore }
