import { proxy } from 'valtio'
import { cloneDeep } from 'lodash'

const initialState = {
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
    emptyTelephone: true
  },
}

const state = proxy(initialState)

export const leadsFiltersActions = {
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

    state.filters.selectedOrder[columnItem] = undefined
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
  setColumns: (columns) => {
    state.filters.columns = columns
  },
  toggleColumnVisibility: (columnId, isVisible) => {
    state.filters.columns = state.filters.columns.map(column =>
      String(column.id) === String(columnId) ? { ...column, visible: isVisible } : column
    )
  },
}

export { state as leadsFiltersStore }
