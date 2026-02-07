import type {
  GetListById2xxFilterDateRange,
  GetListById2xxFilterFunnelsItem,
  GetListById2xxFilterPagesItem,
  GetListById2xxFilterProductsPriceRange,
  GetListById2xxFilterProductsSoldRange,
  ListLeadsBodyPaymentsFilter,
} from '@clickmax/crm-sdk'

import { proxy } from 'valtio'

export type Filters = typeof state.filters
export type PaymentsFilters = typeof state.paymentsFilter

interface LeadsDrawerFiltersState {
  filters: {
    name?: string
    document?: string
    email?: string
    dateRange?: GetListById2xxFilterDateRange
    productsPriceRange?: GetListById2xxFilterProductsPriceRange
    productsSoldRange?: GetListById2xxFilterProductsSoldRange
    utm_campaign?: string
    utm_content?: string
    utm_medium?: string
    utm_source?: string
    utm_term?: string
    status?: any
    funnels?: GetListById2xxFilterFunnelsItem[]
    pages?: GetListById2xxFilterPagesItem[]
    projects?: string[]
    tags?: string[]
    excludes?: string[]
    includes?: string[]
    searchText?: string
    emptyEmail?: boolean
    emptyTelephone?: boolean
  }
  paymentsFilter: ListLeadsBodyPaymentsFilter
  selectedItems: any[]
  applyFilter: boolean
}

const state = proxy<LeadsDrawerFiltersState>({
  filters: {
    dateRange: undefined,
    document: '',
    email: '',
    excludes: [],
    funnels: [],
    includes: [],
    name: '',
    pages: [],
    productsPriceRange: undefined,
    productsSoldRange: undefined,
    projects: [],
    searchText: '',
    status: [],
    tags: [],
    utm_campaign: '',
    utm_content: '',
    utm_medium: '',
    utm_source: '',
    utm_term: '',
    emptyEmail: true,
    emptyTelephone: true,
  },
  paymentsFilter: {
    lastPurchaseDate: undefined,
    lastPurchaseValue: undefined,
    averageTicket: undefined,
    lifeTimeValue: undefined,
    numberOfPurchases: undefined,
    productName: '',
    subscriptionPlan: undefined,
    subscriptionStatus: [],
  },
  selectedItems: [],
  applyFilter: false,
})

export const leadsDrawerFiltersActions = proxy({
  setFilter: <K extends keyof Filters>(
    key: K,
    data: Filters[K] extends any[] ? (Filters[K] extends (infer U)[] ? U : never) : Filters[K],
  ) => {
    if (Array.isArray(state.filters[key])) {
      state.filters[key] = [...(state.filters[key] as unknown as any[]), data] as Filters[K]
    } else {
      state.filters[key] = data as Filters[K]
    }
  },

  setPaymentsFilter: <K extends keyof PaymentsFilters>(
    key: K,
    data: PaymentsFilters[K] extends any[]
      ? PaymentsFilters[K] extends (infer U)[]
        ? U
        : never
      : PaymentsFilters[K],
  ) => {
    if (Array.isArray(state.paymentsFilter[key])) {
      state.paymentsFilter[key] = [
        ...(state.paymentsFilter[key] as unknown as any[]),
        data,
      ] as PaymentsFilters[K]
    } else {
      state.paymentsFilter[key] = data as PaymentsFilters[K]
    }
  },

  removeFilter: <K extends keyof Filters>(
    key: K,
    data: Filters[K] extends (infer U)[] ? U : never,
  ) => {
    if (Array.isArray(state.filters[key])) {
      state.filters[key] = (state.filters[key] as unknown as any[]).filter(
        (item: typeof data) => item !== data,
      ) as Filters[K]
    } else {
      throw new Error(`Key ${String(key)} is not an array.`)
    }

    state.filters[key] = (state.filters[key] as unknown as any[]).filter((item: typeof data) => {
      if (data === undefined) return item !== undefined
      return item !== data
    }) as Filters[K]
  },

  removePaymentsFilter: <K extends keyof PaymentsFilters>(
    key: K,
    data: PaymentsFilters[K] extends (infer U)[] ? U : never,
  ) => {
    if (Array.isArray(state.paymentsFilter[key])) {
      state.paymentsFilter[key] = (state.paymentsFilter[key] as unknown as any[]).filter(
        (item: typeof data) => item !== data,
      ) as PaymentsFilters[K]
    } else {
      throw new Error(`Key ${String(key)} is not an array.`)
    }

    state.paymentsFilter[key] = (state.paymentsFilter[key] as unknown as any[]).filter(
      (item: typeof data) => {
        if (data === undefined) return item !== undefined
        return item !== data
      },
    ) as PaymentsFilters[K]
  },

  applyFilter: (status = true) => {
    state.applyFilter = status
  },

  setSelected: (data: { name: string; id: string; type: string }) => {
    if (!state.selectedItems.find((item) => item.id === data.id && item.type === data.type)) {
      state.selectedItems = [...state.selectedItems, data]
    }
  },

  removeSelectedItem: (data: { name: string; id: string; type: string }) => {
    state.selectedItems = state.selectedItems.filter(
      (item) => !(item.id === data.id && item.type === data.type),
    )
  },

  reset: () => {
    state.filters = {
      name: '',
      document: '',
      email: '',
      dateRange: undefined,
      productsPriceRange: undefined,
      productsSoldRange: undefined,
      utm_campaign: '',
      utm_content: '',
      utm_medium: '',
      utm_source: '',
      utm_term: '',
      status: [],
      funnels: [],
      pages: [],
      projects: [],
      tags: [],
      excludes: [],
      includes: [],
      searchText: '',
      emptyEmail: true,
      emptyTelephone: true,
    }
    state.paymentsFilter = {
      lastPurchaseDate: undefined,
      lastPurchaseValue: undefined,
      averageTicket: undefined,
      lifeTimeValue: undefined,
      numberOfPurchases: undefined,
      productName: '',
      subscriptionPlan: undefined,
      subscriptionStatus: [],
    }
    state.selectedItems = []
    state.applyFilter = false
  },

  setAllFilters: (data: any) => {
    const { projects, tags, ...rest } = data

    const filtersKeys = Object.keys(state.filters)
    const paymentsFilterKeys = Object.keys(state.paymentsFilter)

    const newFilters = Object.fromEntries(
      Object.entries(rest).filter(([key]) => filtersKeys.includes(key)),
    )
    const newPaymentsFilters = Object.fromEntries(
      Object.entries(rest).filter(([key]) => paymentsFilterKeys.includes(key)),
    )

    state.filters = {
      ...state.filters,
      ...newFilters,
      projects,
      tags,
    }

    state.paymentsFilter = {
      ...state.paymentsFilter,
      ...newPaymentsFilters,
    }

    const projectsSelected =
      projects?.map((project: any) => ({
        name: project.name,
        id: project.id,
        type: 'projects',
      })) ?? []

    const tagsSelected =
      tags?.map((tag: any) => ({
        name: tag.name,
        id: tag.id,
        type: 'tags',
      })) ?? []

    state.selectedItems = [...state.selectedItems, ...projectsSelected, ...tagsSelected]
  },
})

export { state as leadsDrawerFiltersStore }
