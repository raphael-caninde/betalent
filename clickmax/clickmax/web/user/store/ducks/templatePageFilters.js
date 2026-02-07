import { proxy } from 'valtio'

const state = proxy({
  selectedPageTypeFilters: [],
  selectedDrawerFilters: { categories: [], tags: [] },
  appliedDrawerFilters: { categories: [], tags: [] },
})

export const templatePageFiltersActions = {
  toggleFilter: (filter, filters) => {
    const isFilterSelected = filters.some(({ id }) => id === filter.id)

    return isFilterSelected
      ? filters.filter(({ id }) => id !== filter.id)
      : [...filters, filter]
  },

  togglePageTypeFilter: (filter) => {
    state.selectedPageTypeFilters = templatePageFiltersActions.toggleFilter(filter, state.selectedPageTypeFilters)
  },

  toggleSearchBarFilter: (filter, pageTypeFilters, categories, themes, colors, elements) => {
    const isPageTypeFilter = pageTypeFilters.some(({ id }) => id === filter.id)
    const isCategoryFilter = categories.some(({ id }) => id === filter.id)
    const isTagFilter = [...themes, ...colors, ...elements].some(({ id }) => id === filter.id)

    if (isPageTypeFilter) {
      templatePageFiltersActions.togglePageTypeFilter(filter)
    } else if (isCategoryFilter) {
      state.selectedDrawerFilters.categories = templatePageFiltersActions.toggleFilter(filter, state.selectedDrawerFilters.categories)
      state.appliedDrawerFilters.categories = templatePageFiltersActions.toggleFilter(filter, state.appliedDrawerFilters.categories)
    } else if (isTagFilter) {
      state.selectedDrawerFilters.tags = templatePageFiltersActions.toggleFilter(filter, state.selectedDrawerFilters.tags)
      state.appliedDrawerFilters.tags = templatePageFiltersActions.toggleFilter(filter, state.appliedDrawerFilters.tags)
    }
  },

  toggleSelectedCategoryFilter: (filter) => {
    state.selectedDrawerFilters.categories = templatePageFiltersActions.toggleFilter(filter, state.selectedDrawerFilters.categories)
  },

  toggleSelectedTagFilter: (filter) => {
    state.selectedDrawerFilters.tags = templatePageFiltersActions.toggleFilter(filter, state.selectedDrawerFilters.tags)
  },

  applyDrawerFilters: () => {
    state.appliedDrawerFilters = { ...state.selectedDrawerFilters }
  },

  clearDrawerFilters: () => {
    state.selectedDrawerFilters = { categories: [], tags: [] }
    state.appliedDrawerFilters = { categories: [], tags: [] }
  },
}

export { state as templatePageFiltersStore }
