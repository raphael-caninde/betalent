import { proxy } from 'valtio'
import { cloneDeep } from 'lodash'

const initialState = {
  filters: {
    body: {
      selectedProjects: [],
      client: null,
      salesAmount: {
        initial: null,
        final: null
      },
      affiliationDate: {
        initial: null,
        final: null
      }
    },
    params: {
      page: 1,
      perPage: 10,
      order: 'asc'
    },
    refetch: false
  }
}

const state = proxy(initialState)

export const myAffiliateFiltersActions = {
  set: (key, data) => {
    if (key === 'refetch') {
      state.filters[key] = data

      return
    }

    state.filters[key] = [...state.filters[key], data]
  },

  setPagination: (key, data) => {
    state.filters.params[key] = data
  },

  setFilter: (key, data) => {
    if (state.filters.body[key] !== data) {
      state.filters.body[key] = data
    }
  },

  setAffiliationDate: (key, data) => {
    if (state.filters.body.affiliationDate[key] !== data) {
      state.filters.body.affiliationDate[key] = data
    }
  },

  setSalesAmount: (key, data) => {
    if (state.filters.body.salesAmount[key] !== data) {
      if (data === 0) {
        state.filters.body.salesAmount[key] = null
        return
      }
      state.filters.body.salesAmount[key] = data
    }
  },

  reset: () => {
    const resetObj = cloneDeep(initialState)
    Object.keys(resetObj).forEach((type) => {
      state[type] = resetObj[type]
    })
  },
}

export { state as myAffiliateFiltersStore }
