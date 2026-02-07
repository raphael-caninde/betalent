import { cloneDeep, isEqual } from 'lodash'
import { proxy } from 'valtio'

export function getInitialWorkflowFilters () {
  return {
    page: 1,
    perPage: 10,
    name: '',
    order: 'recent',
    status: [],
    modes: ['draft', 'scheduled', 'active', 'closed'],
    category: null,
    refetch: false
  }
}
export const initialState = { filters: getInitialWorkflowFilters() }

const state = proxy(initialState)

export const workflowFiltersActions = {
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

  setSelected: (key, data) => {
    if (!state.filters[key].includes(data)) {
      state.filters[key] = [...state.filters[key], data]
    }
  },

  setModes: (modes) => {
    state.filters.modes = modes
  },

  setCategory: (category) => {
    state.filters.category = category
  },

  remove: (key, data, isRefetch) => {
    if (isRefetch) {
      state.filters.refetch = true
    }
    state.filters[key] = state.filters[key].filter(item => item !== data)
  },

  setOrder: (orderItem) => {
    state.filters.order = orderItem
  },

  setName: (name) => {
    state.filters.name = name
  },

  removeOrder: (columnItem) => {
    const index = state.filters.column.indexOf(columnItem)

    state.filters.selectedOrder[columnItem] = ''
    if (index !== -1) {
      state.filters.column.splice(index, 1)
      state.filters.order.splice(index, 1)
    }
  },

  resetSingleFilter: (key) => {
    const resetObj = cloneDeep(initialState.filters[[key]])
    state.filters[key] = resetObj
  },

  reset: () => {
    const resetObj = getInitialWorkflowFilters()
    Object.keys(resetObj).forEach((key) => {
      state.filters[key] = resetObj[key]
    })
  }
}

export { state as workflowFiltersStore }
