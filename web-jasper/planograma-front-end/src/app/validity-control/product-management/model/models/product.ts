import type { StringFilterOption } from '@/app/planograms/notification/model/models/filter-options'

export interface ProductManagementQueryParams {
  [x: string]: any
  storeId?: number
  categories?: string[]
  isExported?: number
  paginate?: boolean
  perPage?: number
  orderBy?: string
  search?: string
  page?: number
  initialDate?: string
  finalDate?: string
  orderDirection?: string
  currentPage?: number
}
export interface ProductManagementResponse {
  id: string
  ean: string
  shelf_life: string
  category: string
  validity_date: string
  status: string
  quantity: string
  last_thirty_days_of_sales: string
  stock_turnover: string
  collect_date: string
  store: string
  product: {
    description: string
  }
}

export interface ProductManagement {
  id: string
  ean: string
  shelfLife: string
  category: string
  validityDate: string
  status: string
  quantity: string
  lastThirtyDaysOfSales: string
  stockTurnover: string
  collectDate: string
  store: string
  product: {
    description: string
  }
  productDescription: string
}

export function productManagementFromJson(json: ProductManagementResponse): ProductManagement {
  return {
    id: json.id,
    ean: json.ean,
    shelfLife: json.shelf_life,
    category: json.category,
    validityDate: json.validity_date,
    status: json.status,
    quantity: json.quantity,
    lastThirtyDaysOfSales: json.last_thirty_days_of_sales,
    stockTurnover: json.stock_turnover,
    collectDate: json.collect_date,
    store: json.store,
    product: json.product,
    productDescription: json.product.description
  }
}

export interface ProductManagementFilters {
  storeId?: number
  categories?: string[]
  period?: Date[]
  status?: string
}

export interface ProductManagementFilterOptions {
  status: Array<StringFilterOption>
  product_validity_ids?: number[]
  store_id?: number
  categories?: string[]
}
