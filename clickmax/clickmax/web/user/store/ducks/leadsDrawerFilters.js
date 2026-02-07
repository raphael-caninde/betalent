import { proxy } from 'valtio'
import { cloneDeep } from 'lodash'

const initialState = {
  filters: {
    dateRange: undefined,
    excludes: [],
    funnels: [],
    includes: [],
    pages: [],
    productsPriceRange: undefined,
    productsSoldRange: undefined,
    projects: [],
    searchText: '',
    tags: [],
    utmCampaign: [],
    utmContent: [],
    utmMedium: [],
    utmSource: [],
    utmTerm: [],
    emptyEmail: true,
    emptyTelephone: true
  },
  selectedItems: [],
  applyFilter: false,
  refetch: false,
}

const state = proxy(initialState)

export const leadsDrawerFiltersActions = {
  set: (key, data) => {
    if (Array.isArray(state.filters[key])) {
      state.filters[key] = [...state.filters[key], data]

      return
    }

    state.filters[key] = data
  },

  setAllFilters: (data) => {
    const { projects, tags, ...otherFilters } = data

    const projectIds = projects.map(project => project.id)
    const tagIds = tags.map(tag => tag.id)

    state.filters = {
      ...state.filters,
      projects: projectIds,
      tags: tagIds,
      ...otherFilters,
    }

    const projectsSelected = data.projects.map(project => ({
      name: project.name,
      id: project.id,
      type: 'projects',
    }))
    const tagsSelected = data.tags.map(tag => ({
      name: tag.name,
      id: tag.id,
      type: 'tags',
    }))

    state.selectedItems = [
      ...state.selectedItems,
      ...projectsSelected,
      ...tagsSelected,
    ]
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

export { state as leadsDrawerFiltersStore }
