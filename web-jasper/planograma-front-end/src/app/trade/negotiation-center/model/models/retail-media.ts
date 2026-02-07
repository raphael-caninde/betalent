export interface ClassificationResource {
  id: string
  name: string
  key: string
  value: string
  type: string
  isActive: string
  image: string | null
}
export interface SupplierResource {
  id: string
  name: string
  cnpj: string
}
export interface RetailMediaItemsResource {
  id: string
  classification: ClassificationResource
  numberOfItems: string
  value: string
  stores: string[] | null
}
export interface RetailMediaResource {
  id: string
  supplier: SupplierResource
  category: string
  initialEffectiveDate: string
  endEffectiveDate: string
  negotiationValue: string
  contract: {
    id: string
    status?: string
  }
}
export interface RetailMediaResponse {
  data: RetailMediaResource[]
}
export interface RetailMediaQueryParams {
  currentPage?: number
  search?: string
  paginate?: boolean
  perPage?: number
  orderBy?: string
  initialDate?: string
  finalDate?: string
  orderDirection?: 'asc' | 'desc' | ''
  page?: number
}
export function retailMediaFromJson(json: Record<string, any>): RetailMediaResource {
  return {
    id: json?.id,
    supplier: {
      id: json?.supplier.id,
      name: json?.supplier.name,
      cnpj: json?.supplier.cnpj
    },
    category: json?.category,
    initialEffectiveDate: json?.initial_effective_date,
    endEffectiveDate: json?.end_effective_date,
    negotiationValue: json?.negotiation_value,
    contract: {
      id: json?.contract?.id,
      status: json?.contract?.status
    }
  }
}
export interface RetailMediaCreate {
  category: string
  supplierId: number
  initialEffectiveDate: string
  endEffectiveDate: string
}
export interface RetailMediaUpdate {
  category?: string
  initialEffectiveDate?: string
  endEffectiveDate?: string
  negotiationValue?: string
  items?: Array<{
    id: number
    classification_id?: number
    number_of_items?: number
    value?: number | null
    stores?: string[]
  }>
}
export type RetailMediaCreateItems = {
  classification_id: number
  number_of_items: number
  value: number | null
  stores: string[]
}[]
export interface RtailMediaCreateItemsBody {
  items: RetailMediaCreateItems[]
}
export function retailMediaItemFromJson(json: any): RetailMediaItemsResource {
  return {
    id: json.id,
    classification: {
      id: json.classification.id,
      name: json.classification.name,
      key: json.classification.key,
      value: json.classification.value,
      type: json.classification.type,
      isActive: json.classification.is_active,
      image: json.classification.image
    },
    numberOfItems: json.number_of_items,
    value: json.value,
    stores: json.stores || null
  }
}
export interface SendRetailMediaEmail {
  message: string
  publicPageUrl: string
  email: string[]
}
export interface RetailMediaFilters {
  supplier?: number
  period?: Date[]
  category?: string
}

export interface RetailNegotiation {
  id: number
  supplier: {
    id: number
    name: string
    cnpj: string
  }
  category: string
  initial_effective_date: string
  end_effective_date: string
  negotiation_value: number
  items: {
    id: number
    number_of_items: number
    value: number
    stores: string[]
  }[]
}
