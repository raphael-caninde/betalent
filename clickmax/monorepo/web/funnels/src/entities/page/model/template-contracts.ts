import type { Page } from './page-contracts.js'
import type { orderParamMapping } from './page-orders.js'

export type PreSelectedFilterType = 'Checkout' | 'Obrigado'

export type FilterType = {
  id: string
  name: string
}

export type OrderType = keyof typeof orderParamMapping

export type ListFilteredTemplateParams = {
  page?: number
  perPage?: number
  order: 'ASC' | 'DESC'
  column: 'name' | 'popular' | 'created_at'
  packName?: string
  isMainPackPage?: boolean
  type: string[]
  category: string[]
  tags: string[]
  isTemplate?: boolean
  search?: string
  fetchTrigger?: number
}

export type ListFilteredTemplateResponse = {
  data: Page[]
  meta: {
    countItens: number
    countPages: number
    perPage: number
  }
}
