import { proxy } from 'valtio'
import type { currency } from '@/constants/currency-type'
import { salesFilters } from '@/constants/sales-filters'
import type { transactionRecurrence } from '@/constants/transaction-recurrence'
import type { transactionStatus } from '@/constants/transaction-status'
import type { transactionType } from '@/constants/transaction-type'

export type Filters = typeof state.salesFilters
export type SalesFilterKey = (typeof salesFilters)[number]
type FilterContext = 'salesFilters' | 'drawerFilters'
type FilterArrayKeys = keyof Pick<Filters, 'contactTags'>
export type TransactionStatus = (typeof transactionStatus)[number]
export type TransactionRecurrence = (typeof transactionRecurrence)[number]
export type TransactionType = (typeof transactionType)[number]
export type CurrencyType = (typeof currency)[number]

interface SalesDrawerFiltersState {
  salesFilters: {
    lastBuyPeriod?: {
      from?: Date
      to?: Date
    }
    transactionPeriod?: {
      from?: Date
      to?: Date
    }
    transactionPaidPeriod?: {
      from?: Date
      to?: Date
    }
    contactName?: string
    contactEmail?: string
    contactDocument?: string
    contactTags?: string[]
    utmSource?: string[]
    utmMedium?: string[]
    utmCampaign?: string[]
    utmTerm?: string[]
    utmContent?: string[]
    transactionStatus?: TransactionStatus[]
    projectIds?: string[]
    productIds?: string[]
    offerIds?: string[]
    transactionRecurrence?: TransactionRecurrence
    currency?: CurrencyType[]
    valueOfLastPurchase?: {
      max?: number
      min?: number
    }
    transactionId?: string
    transactionShortenId?: string
    transactionType?: TransactionType[]
    order?: 'desc' | 'asc'
  }
  drawerFilters: SalesDrawerFiltersState['salesFilters']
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

const initialSalesFilters: SalesDrawerFiltersState['salesFilters'] = {
  lastBuyPeriod: {
    from: undefined,
    to: undefined,
  },
  transactionPeriod: {
    from: undefined,
    to: undefined,
  },
  transactionPaidPeriod: {
    from: undefined,
    to: undefined,
  },
  contactName: '',
  contactEmail: '',
  contactDocument: '',
  contactTags: [],
  utmSource: [],
  utmMedium: [],
  utmCampaign: [],
  utmTerm: [],
  utmContent: [],
  transactionStatus: [],
  projectIds: [],
  productIds: [],
  offerIds: [],
  transactionRecurrence: undefined,
  currency: [],
  valueOfLastPurchase: {
    max: undefined,
    min: undefined,
  },
  transactionId: '',
  transactionShortenId: '',
  transactionType: [],
  order: 'desc',
}

const initialDrawerFilters: SalesDrawerFiltersState['drawerFilters'] = {
  ...initialSalesFilters,
}

const initialTableState: SalesDrawerFiltersState['table'] = {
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
}

const state = proxy<SalesDrawerFiltersState>({
  salesFilters: { ...initialSalesFilters },
  drawerFilters: { ...initialDrawerFilters },
  table: { ...initialTableState },
  activeFiltersCount: 0,
})

export const salesDrawerFiltersActions = proxy({
  set: <K extends keyof Filters>(
    key: K,
    data: Filters[K] extends any[] ? (Filters[K] extends (infer U)[] ? U : never) : Filters[K],
  ) => {
    if (Array.isArray(state.salesFilters[key])) {
      state.salesFilters[key] = [
        ...(state.salesFilters[key] as unknown as any[]),
        data,
      ] as Filters[K]
    } else {
      state.salesFilters[key] = data as Filters[K]
    }
  },

  removeFrom: <K extends FilterArrayKeys>(
    context: FilterContext,
    key: K,
    data: Filters[K] extends (infer U)[] ? U : never,
  ) => {
    if (state[context][key]) {
      state[context][key] = state[context][key].filter((item) => item !== data) as Filters[K]
    }
  },

  updateFilterState: <T extends Filters>(filterState: T, key: keyof T, value: T[keyof T]): T => {
    return { ...filterState, [key]: value }
  },

  setFilter: <K extends SalesFilterKey>(key: K, value: Filters[K]) => {
    state.salesFilters = salesDrawerFiltersActions.updateFilterState(state.salesFilters, key, value)
  },

  setDrawerFilter: <K extends SalesFilterKey>(key: K, value: Filters[K]) => {
    state.drawerFilters = salesDrawerFiltersActions.updateFilterState(
      state.drawerFilters,
      key,
      value,
    )
  },

  applyDrawerFilters: () => {
    state.salesFilters = { ...state.drawerFilters }
  },

  getActiveFilters: (): { name: SalesFilterKey; value: any }[] => {
    const result: { name: SalesFilterKey; value: any }[] = []

    for (const key of salesFilters) {
      const value = state.salesFilters[key]
      const isActive = Array.isArray(value)
        ? value.length > 0
        : typeof value === 'object' && value !== null
          ? Object.values(value).some((v) => v !== undefined && v !== '')
          : value !== undefined && value !== ''

      if (isActive) result.push({ name: key, value })
    }

    state.activeFiltersCount = result.length
    return result
  },

  resetFilter: <K extends keyof Filters>(context: FilterContext, key: K) => {
    const defaultValue = initialSalesFilters[key]
    state[context][key] = defaultValue as Filters[K]
  },

  reset: () => {
    state.salesFilters = { ...initialSalesFilters }
    state.drawerFilters = { ...initialDrawerFilters }
    state.activeFiltersCount = 0
  },

  setPagination: (page: number) => {
    state.table.page = page
  },

  setPerPage: (perPage: number) => {
    state.table.perPage = perPage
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

export { state as salesDrawerFiltersStore }
