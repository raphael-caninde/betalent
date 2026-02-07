export interface SelectCollectedProducts {
  storeId?: string
  categories?: string[]
  period?: Date[]
  status?: 'red' | 'orange' | 'yellow' | 'green' | 'no_data'
  search?: string
  paginate?: boolean
  per_page?: number
  order_by?: 'product_id' | 'store_id' | 'collect_date' | 'validity_data' | 'quantity'
  order_direction?: 'asc' | 'desc'
}
