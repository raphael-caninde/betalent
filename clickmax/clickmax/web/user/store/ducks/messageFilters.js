import { cloneDeep, isEqual } from 'lodash'
import { proxy } from 'valtio'

const initialState = {
  filters: {
    page: 1,
    perPage: 10,
    name: '',
    platform: '',
    orderByMode: 'recent',
    refetch: false
  }
}

const state = proxy(initialState)

export const messageFiltersActions = {
  set: (key, data) => {
    if (key === 'refetch') {
      state.filters[key] = data

      return
    }

    state.filters[key] = [...state.filters[key], data]
  },

  stateIsEqual: () => {
    return isEqual(initialState.filters, state.filters)
  },

  setPagination: (key, data) => {
    state.filters[key] = data
  },

  remove: (key, data, isRefetch) => {
    if (isRefetch) {
      state.filters.refetch = true
    }
    state.filters[key] = state.filters[key].filter(item => item !== data)
  },

  setOrder: (orderItem) => {
    state.filters.orderByMode = orderItem
  },

  setName: (name) => {
    state.filters.name = name
  },

  setPlatform: (platform) => {
    state.filters.platform = platform
  },

  resetSingleFilter: (key) => {
    const resetObj = cloneDeep(initialState.filters[[key]])
    state.filters[key] = resetObj
  },

  reset: () => {
    const resetObj = cloneDeep(initialState)
    Object.keys(resetObj).forEach((key) => {
      state[key] = resetObj[key]
    })
  },
}

export { state as messageFiltersStore }
