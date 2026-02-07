import { cloneDeep } from 'lodash'
import { proxy } from 'valtio'

type Filters = typeof state.filters

interface SalesAmount {
  initial: number | undefined
  final: number | undefined
}

interface AffiliationDate {
  initial: string | null
  final: string | null
}

interface FilterBody {
  selectedProjects: string[]
  client: string
  salesAmount: SalesAmount
  affiliationDate: AffiliationDate
}

interface MyAffiliateFiltersState {
  filters: {
    body: FilterBody
    selectedFilters: object
    page: number
    perPage: number
    order: 'asc' | 'desc'
    refetch: boolean
  }
}

const state = proxy<MyAffiliateFiltersState>({
  filters: {
    body: {
      selectedProjects: [],
      client: '',
      salesAmount: {
        initial: undefined,
        final: undefined,
      },
      affiliationDate: {
        initial: null,
        final: null,
      },
    },
    selectedFilters: {},
    page: 1,
    perPage: 10,
    order: 'asc',
    refetch: false,
  },
})

export const myAffiliateFiltersActions = proxy({
  set: <K extends keyof Filters>(
    key: K,
    data: K extends 'refetch' ? boolean : Filters[K] extends (infer U)[] ? U : never,
  ) => {
    if (key === 'refetch') {
      state.filters[key] = data as Filters[K]
      return
    }

    if (Array.isArray(state.filters[key])) {
      state.filters[key] = [...state.filters[key], data] as unknown as Filters[K]
    } else {
      throw new Error(`Key ${String(key)} is not an array.`)
    }
  },

  setPagination: <K extends keyof Filters>(key: K, data: Filters[K]) => {
    state.filters[key] = data
  },

  setFilter: <K extends keyof FilterBody>(key: K, data: FilterBody[K]) => {
    if (state.filters.body[key] !== data) {
      state.filters.body[key] = data
    }
  },

  setAffiliationDate: (
    key: keyof AffiliationDate,
    data: AffiliationDate[keyof AffiliationDate],
  ) => {
    if (state.filters.body.affiliationDate[key] !== data) {
      state.filters.body.affiliationDate[key] = data
    }
  },

  setSalesAmount: (key: keyof SalesAmount, data: SalesAmount[keyof SalesAmount]) => {
    if (state.filters.body.salesAmount[key] !== data) {
      if (data === 0) {
        state.filters.body.salesAmount[key] = undefined
        return
      }
      state.filters.body.salesAmount[key] = data
    }
  },

  reset: () => {
    state.filters.selectedFilters = cloneDeep(state)
  },

  applyFilters: () => {
    state.filters.selectedFilters = cloneDeep(state.filters.body)
  },
})

export { state as myAffiliateFiltersStore }
