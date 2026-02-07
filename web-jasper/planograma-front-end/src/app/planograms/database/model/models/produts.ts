export interface ProductDatabase {
  companyName: string
  storeName: string
  id: string
  description: string
  ean: string
  status: string
  isActive: string
  category: string
  subcategory: string
  segment: string
  subsegment: string
  productType: string
  totalSold: string
  averageCost: string
  averageMargin: string
  cost: string
  averagePrice: string
  soldQuantity: string
  stock: string
  createdAt: string
  updatedAt: string
  productRegistrationDate: string
}

export interface ProductQueryParams {
  companyId?: number
  storeIds?: number[]
  categories?: string[]
  subCategories?: string[]
  segments?: string[]
  subSegments?: string[]
  typeProduct?: string[]
  perPage?: number
  page?: number
  search?: string
  orderBy?: string
  orderDirection?: string
}

export const productFromJson = (json: Record<string, any>): ProductDatabase => {
  return {
    companyName: json.company_name,
    storeName: json.store_name,
    id: json.id,
    description: json.description,
    ean: json.ean,
    status: json.status,
    isActive: json.is_active,
    category: json.category,
    subcategory: json.subcategory,
    segment: json.segment,
    subsegment: json.subsegment,
    productType: json.product_type,
    totalSold: json.total_sold,
    averageCost: json.average_cost,
    averageMargin: json.average_margin,
    cost: json.cost,
    averagePrice: json.average_price,
    soldQuantity: json.sold_quantity,
    stock: json.stock,
    createdAt: json.created_at,
    updatedAt: json.updated_at,
    productRegistrationDate: `${json.product_registration_date.toString().replace(' ', 'T')}Z`
  }
}

export interface DataBaseSelectedOptions {
  companyId?: number
  storeIds?: number[]
  categories?: string[]
  subCategories?: string[]
  segments?: string[]
  subSegments?: string[]
  typeProduct?: string[]
  period: Array<null | Date>
  searchEan: ''
  searchDescription: ''
}
