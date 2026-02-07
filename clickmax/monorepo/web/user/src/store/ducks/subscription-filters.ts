import { proxy } from 'valtio'
import type { leadStatus } from '@/constants/lead-status'
import type { offerCurrencies } from '@/constants/offer-currencies'
import type { plans } from '@/constants/plans'
import type {
  subscriptionArrayFilters,
  subscriptionDateFilters,
  subscriptionFilters,
  subscriptionRangeFilters,
} from '@/constants/subscription-filters'
import type { subscriptionStatus } from '@/constants/subscription-status'
import type { transactionRecurrences } from '@/constants/transaction-recurrences'
import type { transactionStatus } from '@/constants/transaction-status'
import type { transactionTypes } from '@/constants/transaction-types'

export type SubscriptionFilterKey = (typeof subscriptionFilters)[number]

export type LeadStatus = (typeof leadStatus)[number]
export type TransactionStatus = (typeof transactionStatus)[number]
export type SubscriptionStatus = (typeof subscriptionStatus)[number]
export type TransactionRecurrence = (typeof transactionRecurrences)[number]
export type Currency = (typeof offerCurrencies)[number]
export type TransactionType = (typeof transactionTypes)[number]
export type SubscriptionPlan = keyof typeof plans

export type DateFilterKey = (typeof subscriptionDateFilters)[number]
export type DateFilter = { from?: Date; to?: Date }
export type RangeFilterKey = (typeof subscriptionRangeFilters)[number]
export type RangeFilter = { min?: number; max?: number }
export type ArrayFilter = (typeof subscriptionArrayFilters)[number]

export type FilterContext = 'filters' | 'drawerFilters'

type ActiveFilter = {
  name: SubscriptionFilterKey
  value: any
}

export interface BaseFilters {
  lastBuyPeriod?: DateFilter
  membershipPeriod?: DateFilter
  transactionCreatedPeriod?: DateFilter
  subscriptionCreatedPeriod?: DateFilter
  contactName?: string
  contactEmail?: string
  contactDocument?: string
  contactStatus?: LeadStatus[]
  contactTags?: string[]
  utmSource?: string[]
  utmMedium?: string[]
  utmCampaign?: string[]
  utmTerm?: string[]
  utmContent?: string[]
  subscriptionStatus?: SubscriptionStatus[]
  transactionStatus?: TransactionStatus[]
  projectIds?: string[]
  productIds?: string[]
  offerIds?: string[]
  transactionRecurrence?: TransactionRecurrence
  currency?: Currency[]
  valueOfLastPurchase?: RangeFilter
  transactionShortenId?: string
  transactionType?: TransactionType[]
  subscriptionPlan?: SubscriptionPlan[]
  offerName?: string
  transactionId?: string
}

interface SubscriptionFiltersState {
  filters: BaseFilters
  drawerFilters: BaseFilters
  table: {
    column: string[]
    columns: any[]
    page: number
    perPage: number
    order: string[]
    selectedOrder: {
      name: string
      createdAt: string
      amount: string
      value: string
    }
  }
  activeFiltersCount: number
}

const initialBaseFilters: BaseFilters = {
  lastBuyPeriod: undefined,
  membershipPeriod: undefined,
  transactionCreatedPeriod: undefined,
  subscriptionCreatedPeriod: undefined,
  contactName: undefined,
  contactEmail: undefined,
  contactDocument: undefined,
  contactStatus: [],
  contactTags: [],
  utmSource: [],
  utmMedium: [],
  utmCampaign: [],
  utmTerm: [],
  utmContent: [],
  subscriptionStatus: [],
  transactionStatus: [],
  projectIds: [],
  productIds: [],
  offerIds: [],
  transactionRecurrence: undefined,
  currency: [],
  valueOfLastPurchase: undefined,
  transactionShortenId: undefined,
  transactionType: [],
  subscriptionPlan: [],
}

const state = proxy<SubscriptionFiltersState>({
  filters: { ...initialBaseFilters },
  drawerFilters: { ...initialBaseFilters },
  table: {
    page: 1,
    perPage: 10,
    order: [],
    selectedOrder: {
      name: '',
      createdAt: '',
      amount: '',
      value: '',
    },
    columns: [],
    column: [],
  },
  activeFiltersCount: 0,
})

export const subscriptionFiltersActions = proxy({
  appendTo: <K extends ArrayFilter>(
    context: FilterContext,
    key: K,
    data: BaseFilters[K] extends (infer U)[] ? U : never,
  ) => {
    if (state[context][key]) {
      state[context][key] = [...state[context][key], data] as BaseFilters[K]
    }
  },

  removeFrom: <K extends ArrayFilter>(
    context: FilterContext,
    key: K,
    data: BaseFilters[K] extends (infer U)[] ? U : never,
  ) => {
    if (state[context][key]) {
      state[context][key] = state[context][key].filter((item) => item !== data) as BaseFilters[K]
    }
  },

  updateFilterState: <T extends BaseFilters>(
    filterState: T,
    key: keyof T,
    value: T[keyof T],
  ): T => {
    return { ...filterState, [key]: value }
  },

  setFilter: <K extends SubscriptionFilterKey>(key: K, value: BaseFilters[K]) => {
    state.filters = subscriptionFiltersActions.updateFilterState(state.filters, key, value)
  },

  setDrawerFilter: <K extends SubscriptionFilterKey>(key: K, value: BaseFilters[K]) => {
    state.drawerFilters = subscriptionFiltersActions.updateFilterState(
      state.drawerFilters,
      key,
      value,
    )
  },

  resetFilter: <K extends keyof BaseFilters>(context: FilterContext, key: K) => {
    const defaultValue = Array.isArray(state[context][key]) ? [] : undefined
    state[context][key] = defaultValue as BaseFilters[K]
  },

  applyDrawerFilters: () => {
    state.filters = { ...state.drawerFilters }
  },

  resetAllFilters: () => {
    state.filters = { ...initialBaseFilters }
    state.drawerFilters = { ...initialBaseFilters }
    state.activeFiltersCount = 0
  },

  getActiveFilters: (): ActiveFilter[] => {
    const result: ActiveFilter[] = []

    const filterKeys = Object.keys(state.filters) as (keyof BaseFilters)[]

    filterKeys.forEach((key) => {
      const currentValue = state.filters[key]
      const initialValue = initialBaseFilters[key]

      let isDifferent = false

      if (Array.isArray(currentValue)) {
        isDifferent = currentValue.length > 0
      } else if (typeof currentValue === 'object') {
        isDifferent = JSON.stringify(currentValue) !== JSON.stringify(initialValue)
      } else {
        isDifferent = currentValue !== initialValue && currentValue !== ''
      }

      if (isDifferent) {
        result.push({
          name: key,
          value: currentValue,
        })
      }
    })

    state.activeFiltersCount = result.length
    return result
  },

  setPagination: (page: number) => {
    state.table.page = page
  },

  setPerPage: (perPage: number) => {
    state.table.perPage = perPage
  },

  setOrder: (columnItem: string, orderItem: string) => {
    const index = state.table.column.indexOf(columnItem)
    state.table.selectedOrder[columnItem as keyof typeof state.table.selectedOrder] = orderItem
    if (index !== -1) {
      state.table.column.splice(index, 1)
      state.table.order.splice(index, 1)
    }
    state.table.column.push(columnItem)
    state.table.order.push(orderItem)
  },

  removeOrder: (columnItem: string) => {
    const index = state.table.column.indexOf(columnItem)
    if (index !== -1) {
      state.table.selectedOrder[columnItem as keyof typeof state.table.selectedOrder] = ''
      state.table.column.splice(index, 1)
      state.table.order.splice(index, 1)
    }
  },

  setColumns: (columns: any[]) => {
    state.table.columns = columns
  },

  toggleColumnVisibility: (columnId: string, isVisible: boolean) => {
    state.table.columns = state.table.columns.map((column) =>
      String(column.id) === String(columnId) ? { ...column, visible: isVisible } : column,
    )
  },
})

export { state as subscriptionFiltersStore }
