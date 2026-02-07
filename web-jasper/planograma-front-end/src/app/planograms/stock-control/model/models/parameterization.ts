export type UpdateProductsParameterization = {
  products: Map<number, number>
  planogramIds: Array<number>
  grouped: number
}
export interface ParameterizationFilterOptions {
  storeIds: Array<{
    label: string
    value: number
  }>
  planogramsIds: Array<{
    label: string
    value: number
  }>
}

export interface ParameterizationSelectedOptions {
  planogramsIds?: number
  storeIds?: number
}

export interface ParameterizationFilter {
  planogramIds?: Array<number>
  storeId?: number
}
