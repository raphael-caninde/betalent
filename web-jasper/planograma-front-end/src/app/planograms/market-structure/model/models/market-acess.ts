export interface MarketAccessSelectedOptions {
  companiesId: number
  storeIds: number
  categories: string[]
  subCategories: string[]
  segments: string[]
  subSegments: string[]
  typeProduct: string[]
  period: Array<null | Date>
  searchEan: ''
  searchDescription: ''
}

export interface ListMarketStructureParams {
  categories?: string[]
  subCategories?: string[]
  segments?: string[]
  subSegments?: string[]
  productType?: string[]
  companyIds?: number[]
  storeIds?: number[]
  searchEan?: string
  searchDescription?: string
  search?: string
  orderBy?: string
  orderDirection?: string
  page?: number
  perPage?: number
}

export interface GenerateListParams {
  companyId?: number
  storeIds?: number[]
  categories?: string[]
  subCategories?: string[]
  segments?: string[]
  subSegments?: string[]
  typeProduct?: string[]
  period?: Array<null | Date>
  searchEan?: string
  searchDescription?: string
  search?: string
  paginate?: boolean
  perPage?: number
  page?: number
  orderBy?: string
  orderDirection?: string
}

export type GenerateListResponse = Omit<ProductMarketStructureResponse, 'id'>

export type GenerateList = Omit<ProductMarketStructure, 'id'>

export interface ProductMarketStructureResponse {
  id: number
  ean: string
  description: string
  abbreviated: string
  brand: string
  packaging: string
  size: string
  attribute: string
  level_1: string
  level_2: string
  level_3: string
  level_4: string
  level_5: string
}

export interface ProductMarketStructure {
  id: number
  ean: string
  description: string
  abbreviated: string
  brand: string
  packaging: string
  size: string
  attribute: string
  category: string
  section: string
  subsection: string
  group: string
  subgroup: string
}

export type UpdateProductMarketStructure = ProductMarketStructure

export type SaveList = Omit<ProductMarketStructure, 'id'>

export function productMarketStructureFromJson(json: Record<any, any>): ProductMarketStructure {
  return {
    id: json.id,
    ean: json.ean,
    description: json.description,
    abbreviated: json.abbreviated,
    brand: json.brand,
    packaging: json.packaging,
    size: json.size,
    attribute: json.attribute,
    category: json.category,
    section: json.section,
    subsection: json.subsection,
    group: json.group,
    subgroup: json.subgroup
  }
}

export function generateListFromJson(json: Record<any, any>): GenerateList {
  return {
    ean: json.ean,
    description: json.description,
    abbreviated: json.abbreviated,
    brand: json.brand,
    packaging: json.packaging,
    size: json.size,
    attribute: json.attribute,
    category: json.category,
    section: json.section,
    subsection: json.subsection,
    group: json.group,
    subgroup: json.subgroup
  }
}

export interface ResponseIA {
  ean: string
  description: string
  abbreviated: string
  brand: string
  packaging: string
  size: string
  attribute: string
  level_1: string
  level_2: string
  level_3: string
  level_4: string
  level_5: string
}

export interface ResponseAIParams {
  search?: string
  perPage?: number
  page?: number
  orderBy?: string
  orderDirection: '' | 'asc' | 'desc'
  batchId?: string | null
}

export interface RequestAIBody {
  tenantIds: number[]
  body: {
    ean: string
    description: string
  }[]
}
