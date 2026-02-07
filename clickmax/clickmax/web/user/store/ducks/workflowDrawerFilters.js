import { proxy } from 'valtio'
import { cloneDeep } from 'lodash'

const initialState = {
  filters: {
    searchText: '',
    status: [],
    channels: [],
  },
  selectedItems: [],
  applyFilter: false,
  refetch: false,
}

const state = proxy(initialState)

export const workflowDrawerFiltersActions = {
  set: (key, data) => {
    if (Array.isArray(state.filters[key])) {
      state.filters[key] = [...state.filters[key], data]

      return
    }

    state.filters[key] = data
  },

  applyFilter: (status = true) => {
    state.applyFilter = status
  },

  remove: (key, data, isRefetch) => {
    if (isRefetch) {
      state.refetch = true
    }
    state.filters[key] = state.filters[key].filter(item => item !== data)
  },

  setSelected: (data) => {
    if (!state.selectedItems.includes(data)) {
      state.selectedItems = [...state.selectedItems, data]
    }
  },

  removeSelectedItem: (data) => {
    state.selectedItems = state.selectedItems.filter(
      item => item.id !== data.id
    )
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

export { state as workflowDrawerFiltersStore }
