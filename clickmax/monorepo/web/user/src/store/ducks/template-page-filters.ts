import { proxy } from 'valtio'

export type FilterTemplateType = {
  id: string
  name: string
}

interface TemplatePageFilterState {
  selectedPageTypeFilters: FilterTemplateType[]
  selectedDrawerFilters: {
    categories: FilterTemplateType[]
    tags: FilterTemplateType[]
  }
  appliedDrawerFilters: {
    categories: FilterTemplateType[]
    tags: FilterTemplateType[]
  }
}

const state = proxy<TemplatePageFilterState>({
  selectedPageTypeFilters: [],
  selectedDrawerFilters: { categories: [], tags: [] },
  appliedDrawerFilters: { categories: [], tags: [] },
})

type ToggleFilter = (
  filter: FilterTemplateType,
  filters: FilterTemplateType[],
) => FilterTemplateType[]

type TogglePageTypeFilter = (filter: FilterTemplateType) => void

type ToggleSearchBarFilter = (
  filter: FilterTemplateType,
  pageTypeFilters: FilterTemplateType[],
  categories: FilterTemplateType[],
  themes: FilterTemplateType[],
  colors: FilterTemplateType[],
  elements: FilterTemplateType[],
) => void

type ToggleSelectedCategoryFilter = (filter: FilterTemplateType) => void

type ToggleSelectedTagFilter = (filter: FilterTemplateType) => void

type ApplyDrawerFilters = () => void

type ClearDrawerFilters = () => void

type ResetPageTypeFilter = () => void

export const templatePageFiltersActions: {
  toggleFilter: ToggleFilter
  togglePageTypeFilter: TogglePageTypeFilter
  toggleSearchBarFilter: ToggleSearchBarFilter
  toggleSelectedCategoryFilter: ToggleSelectedCategoryFilter
  toggleSelectedTagFilter: ToggleSelectedTagFilter
  applyDrawerFilters: ApplyDrawerFilters
  clearDrawerFilters: ClearDrawerFilters
  resetPageTypeFilter: ResetPageTypeFilter
} = {
  toggleFilter: (filter, filters) => {
    const isFilterSelected = filters.some(({ id }) => id === filter.id)

    return isFilterSelected ? filters.filter(({ id }) => id !== filter.id) : [...filters, filter]
  },

  togglePageTypeFilter: (filter) => {
    state.selectedPageTypeFilters = templatePageFiltersActions.toggleFilter(
      filter,
      state.selectedPageTypeFilters,
    )
  },

  resetPageTypeFilter: () => {
    state.selectedPageTypeFilters = []
  },

  toggleSearchBarFilter: (filter, pageTypeFilters, categories, themes, colors, elements) => {
    const isPageTypeFilter = pageTypeFilters.some(({ id }) => id === filter.id)
    const isCategoryFilter = categories.some(({ id }) => id === filter.id)
    const isTagFilter = [...themes, ...colors, ...elements].some(({ id }) => id === filter.id)

    if (isPageTypeFilter) {
      templatePageFiltersActions.togglePageTypeFilter(filter)
    } else if (isCategoryFilter) {
      state.selectedDrawerFilters.categories = templatePageFiltersActions.toggleFilter(
        filter,
        state.selectedDrawerFilters.categories,
      )
      state.appliedDrawerFilters.categories = templatePageFiltersActions.toggleFilter(
        filter,
        state.appliedDrawerFilters.categories,
      )
    } else if (isTagFilter) {
      state.selectedDrawerFilters.tags = templatePageFiltersActions.toggleFilter(
        filter,
        state.selectedDrawerFilters.tags,
      )
      state.appliedDrawerFilters.tags = templatePageFiltersActions.toggleFilter(
        filter,
        state.appliedDrawerFilters.tags,
      )
    }
  },

  toggleSelectedCategoryFilter: (filter) => {
    state.selectedDrawerFilters.categories = templatePageFiltersActions.toggleFilter(
      filter,
      state.selectedDrawerFilters.categories,
    )
  },

  toggleSelectedTagFilter: (filter) => {
    state.selectedDrawerFilters.tags = templatePageFiltersActions.toggleFilter(
      filter,
      state.selectedDrawerFilters.tags,
    )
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
