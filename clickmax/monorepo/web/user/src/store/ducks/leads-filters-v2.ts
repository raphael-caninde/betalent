import { proxy } from 'valtio'

type ActiveFilter = {
  name: string
  category: 'filters' | 'paymentsFilter'
  type: 'string' | 'dateRange' | 'priceRange'
  value: unknown
}

interface LeadsFiltersV2State {
  filters: {
    name?: string
    email?: string
    document?: string
  }
  paymentsFilter: {
    lastPurchaseDate: {
      from?: Date
      to?: Date
      period?: string
    }
    captureDate: {
      from?: Date
      to?: Date
      period?: string
    }
    lifeTimeValue: {
      from?: number
      to?: number
    }
    ticketAverage: {
      from?: number
      to?: number
    }
    purchaseValue: {
      from?: number
      to?: number
    }
  }
  table: {
    column: string[]
    columns: any[]
    page: number
    perPage: number
    order: string[]
    selectedOrder: {
      name: string
      createdAt: string
      amount: string
      value: string
    }
  }
  activeFiltersCount: number
}

const defaultFilters = {
  filters: {
    name: undefined,
    email: undefined,
    document: undefined,
  },
  paymentsFilter: {
    lastPurchaseDate: {
      from: undefined,
      to: undefined,
      period: undefined,
    },
    captureDate: {
      from: undefined,
      to: undefined,
      period: undefined,
    },
    lifeTimeValue: {
      from: undefined,
      to: undefined,
    },
    ticketAverage: {
      from: undefined,
      to: undefined,
    },
    purchaseValue: {
      from: undefined,
      to: undefined,
    },
  },
}

const state = proxy<LeadsFiltersV2State>({
  filters: defaultFilters.filters,
  paymentsFilter: defaultFilters.paymentsFilter,
  table: {
    page: 1,
    perPage: 10,
    order: [],
    selectedOrder: {
      name: '',
      createdAt: '',
      amount: '',
      value: '',
    },
    columns: [],
    column: [],
  },
  activeFiltersCount: 0,
})

export const leadsFiltersV2Actions = proxy({
  setPaymentsFilter: <K extends keyof LeadsFiltersV2State['paymentsFilter']>(
    key: K,
    data: LeadsFiltersV2State['paymentsFilter'][K],
  ) => {
    state.paymentsFilter[key] = data
  },

  setFilters: <K extends keyof LeadsFiltersV2State['filters']>(
    key: K,
    data: LeadsFiltersV2State['filters'][K],
  ) => {
    state.filters[key] = data
  },

  removeFilter: (name: string) => {
    if (name in state.filters) {
      state.filters[name as keyof typeof state.filters] = undefined
    }

    if (name in state.paymentsFilter) {
      state.paymentsFilter[name as keyof typeof state.paymentsFilter] = {
        from: undefined,
        to: undefined,
        period: undefined,
      }
    }
  },

  getActiveFilters: () => {
    const result: ActiveFilter[] = []

    for (const key of Object.keys(state.filters)) {
      const value = state.filters[key as keyof typeof state.filters]

      if (
        (typeof value === 'object' && Object.keys(value).length > 0) ||
        (typeof value === 'string' && value !== '')
      ) {
        result.push({
          name: key,
          category: 'filters',
          type: 'string',
          value: state.filters[key as keyof typeof state.filters],
        })
      }
    }

    for (const key of Object.keys(state.paymentsFilter)) {
      const value = state.paymentsFilter[key as keyof typeof state.paymentsFilter]

      if (
        (typeof value === 'object' &&
          Object.values(value).filter((v) => v !== undefined).length > 0) ||
        (typeof value === 'string' && value !== '')
      ) {
        result.push({
          name: key,
          category: 'paymentsFilter',
          type: 'priceRange',
          value: state.paymentsFilter[key as keyof typeof state.paymentsFilter],
        })
      }
    }

    return result
  },

  resetFilters: () => {
    state.filters = defaultFilters.filters
    state.paymentsFilter = defaultFilters.paymentsFilter
  },
})

export { state as leadsFiltersV2Store }
