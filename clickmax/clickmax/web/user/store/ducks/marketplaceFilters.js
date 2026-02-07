import { proxy } from 'valtio'
import { cloneDeep } from 'lodash'

const initialState = {
  filters: {
    page: 1,
    perPage: 10,
    range: 'month',
    productId: null,
    status: 'all',
    client: null,
    selectedOrder: {
      name: '',
      createdAt: '',
      amount: ''
    },
    column: [],
    order: [],
    selectedFilters: [],
    refetch: false
  }
}

const state = proxy(initialState)

export const marketplaceFiltersActions = {
  set: (key, data) => {
    if (key === 'refetch') {
      state.filters[key] = data

      return
    }

    state.filters[key] = [...state.filters[key], data]
  },

  setPagination: (key, data) => {
    state.filters[key] = data
  },

  setSelected: (key, data) => {
    if (!state.filters[key].includes(data)) {
      state.filters[key] = [...state.filters[key], data]
    }
  },

  setFilter: (key, data) => {
    if (state.filters[key] !== data) {
      state.filters[key] = data
    }
  },

  remove: (key, data, isRefetch) => {
    if (isRefetch) {
      state.filters.refetch = true
    }
    state.filters[key] = state.filters[key].filter(item => item !== data)
  },

  setOrder: (columnItem, orderItem) => {
    const index = state.filters.column.indexOf(columnItem)

    state.filters.selectedOrder[columnItem] = orderItem

    if (index !== -1) {
      state.filters.column.splice(index, 1)
      state.filters.order.splice(index, 1)
    }

    state.filters.column.push(columnItem)
    state.filters.order.push(orderItem)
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
    const resetObj = cloneDeep(initialState)
    Object.keys(resetObj).forEach((key) => {
      state[key] = resetObj[key]
    })
  },
}

export { state as marketplaceFiltersStore }
