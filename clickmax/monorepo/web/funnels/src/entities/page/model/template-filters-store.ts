import { proxy, useSnapshot } from 'valtio'

import type { FilterType } from './template-contracts.js'

interface Store {
  selectedPageTypeFilters: FilterType[]
  selectedDrawerFilters: { categories: FilterType[]; tags: FilterType[] }
  appliedDrawerFilters: { categories: FilterType[]; tags: FilterType[] }
  isTemplate: boolean
}

const store: Store = proxy({
  selectedPageTypeFilters: [],
  selectedDrawerFilters: { categories: [], tags: [] },
  appliedDrawerFilters: { categories: [], tags: [] },
  isTemplate: true,
})

const actions = {
  toggleIsTemplate: () => {
    store.isTemplate = !store.isTemplate
  },

  toggleFilter: (filter: FilterType, filters: FilterType[]): FilterType[] => {
    const isFilterSelected = filters.some(({ id }) => id === filter.id)

    return isFilterSelected ? [] : [filter]
  },

  togglePageTypeFilter: (filter: FilterType) => {
    store.selectedPageTypeFilters = actions.toggleFilter(filter, store.selectedPageTypeFilters)
  },

  toggleSearchBarFilter: (
    filter: FilterType,
    pageTypeFilters: FilterType[],
    categories: FilterType[],
    themes: FilterType[],
    colors: FilterType[],
    elements: FilterType[],
  ) => {
    const isPageTypeFilter = pageTypeFilters.some(({ id }) => id === filter.id)
    const isCategoryFilter = categories.some(({ id }) => id === filter.id)
    const isTagFilter = [...themes, ...colors, ...elements].some(({ id }) => id === filter.id)

    if (isPageTypeFilter) {
      actions.togglePageTypeFilter(filter)
      return
    }

    if (isCategoryFilter) {
      store.selectedDrawerFilters.categories = actions.toggleFilter(
        filter,
        store.selectedDrawerFilters.categories,
      )
      store.appliedDrawerFilters.categories = actions.toggleFilter(
        filter,
        store.appliedDrawerFilters.categories,
      )
      return
    }

    if (isTagFilter) {
      store.selectedDrawerFilters.tags = actions.toggleFilter(
        filter,
        store.selectedDrawerFilters.tags,
      )
      store.appliedDrawerFilters.tags = actions.toggleFilter(
        filter,
        store.appliedDrawerFilters.tags,
      )
    }
  },

  toggleSelectedCategoryFilter: (filter: FilterType) => {
    store.selectedDrawerFilters.categories = actions.toggleFilter(
      filter,
      store.selectedDrawerFilters.categories,
    )
  },

  toggleSelectedTagFilter: (filter: FilterType) => {
    store.selectedDrawerFilters.tags = actions.toggleFilter(
      filter,
      store.selectedDrawerFilters.tags,
    )
  },

  applyDrawerFilters: () => {
    store.appliedDrawerFilters = { ...store.selectedDrawerFilters }
  },

  clearDrawerFilters: () => {
    store.selectedDrawerFilters = { categories: [], tags: [] }
    store.appliedDrawerFilters = { categories: [], tags: [] }
  },

  setInitialPageTypeFilters: (filters: FilterType[]) => {
    store.selectedPageTypeFilters = filters
  },
}

export function useTemplateFilters() {
  const snapshot = useSnapshot(store)
  return { snapshot, actions }
}

export { actions as templateFiltersActions }
