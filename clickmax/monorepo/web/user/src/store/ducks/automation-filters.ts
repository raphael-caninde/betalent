import type {
  ListFlowsCategory,
  ListFlowsModesItem,
  ListFlowsOrderBy,
  ListFlowsOrderByMode,
  ListFlowsParams,
} from '@clickmax/flows-sdk'
import { cloneDeep } from 'lodash'
import { proxy } from 'valtio'

interface FiltersState {
  page: number
  perPage: number
  modes?: (keyof typeof ListFlowsModesItem)[]
  category?: keyof typeof ListFlowsCategory
  name?: string
  orderBy: keyof typeof ListFlowsOrderBy
  orderByMode: keyof typeof ListFlowsOrderByMode
}

interface State {
  filters: ListFlowsParams
}

const initialState: State = {
  filters: {
    page: 1,
    perPage: 10,
    modes: ['draft', 'scheduled', 'active', 'closed', 'template'],
    category: undefined,
    name: undefined,
    orderBy: 'createdAt',
    orderByMode: 'desc',
  },
}

const state = proxy(initialState)

export const automationFiltersActions = {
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

  setOrderBy: (value: keyof typeof ListFlowsOrderBy) => {
    if (value === state.filters.orderBy) {
      state.filters.orderByMode = state.filters.orderByMode === 'asc' ? 'desc' : 'asc'
    } else {
      state.filters.orderBy = value
      state.filters.orderByMode = 'desc'
    }
  },

  setPagination: (page: number) => {
    state.filters.page = page
  },

  setPerPage: (perPage: number) => {
    state.filters.perPage = perPage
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

  resetSingleFilter: <K extends keyof FiltersState>(key: K) => {
    state.filters[key] = cloneDeep(initialState.filters[key])
  },

  reset: () => {
    const resetObj = cloneDeep(initialState)

    for (const key of Object.keys(resetObj)) {
      state[key as keyof State] = resetObj[key as keyof State]
    }
  },

  toggleArchivedMode: () => {
    const currentModes = state.filters.modes || []
    const isArchivedOnly = currentModes.length === 1 && currentModes[0] === 'archived'

    state.filters.modes = isArchivedOnly ? cloneDeep(initialState.filters.modes) : ['archived']

    state.filters.page = 1
  },
}

export { state as automationFiltersStore }
