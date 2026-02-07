export interface ProductAuditChart {
  totalProducts: number
  totalProductsPDV: number
  totalProductsOnBreak: number
  stockRupturePercentage: number
}

export interface ProductAuditChartQueryParams {
  storeIds?: number
  planogramIds?: number
  companyId?: number
}

export type UpdateProductsRupture = {
  products: Set<number>
}

export interface AuditingFilterOptions {
  companyId?: Array<{ label: string; value: number }>
  storeIds: Array<{ label: string; value: number }>
  planogramsIds: Array<{ label: string; value: number }>
  viewMode: Array<{ label: string; value: ViewMode }>
}

export type OrderBy =
  | 'product_id'
  | 'description'
  | 'planogram_name'
  | 'supplier'
  | 'ean'
  | 'point_of_sales'
  | 'stock'

export interface AuditingSelectedOptions {
  companyId?: number | Array<number>
  planogramsIds?: Array<number> | number
  storeIds?: Array<number> | number
  viewMode?: ViewMode
}

type ViewMode = '' | 'gondola' | 'list'
