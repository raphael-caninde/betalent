export interface Opportunity {
  id: string
  name: string
  key: string
  value: number
  type: string
  isActive: string
  image: string
}

export interface OpportunityQueryParams {
  currentPage?: number
  perPage?: number | string
  search?: string
  orderBy?: string
  orderDirection?: string
  page?: number
  paginate?: boolean
}

export function opportunyFromJson(json: Record<string, any>): Opportunity {
  return {
    id: json.id,
    name: json.name,
    image: json.image,
    isActive: json.is_active,
    key: json.key,
    value: json.value,
    type: json.type
  }
}

export interface OpportunityUpdate {
  name?: string
  key?: string
  value?: number
  type?: string
}

export interface OpportunityCreate {
  name: string
  key: string
  value: number
  type: string
  image?: File
}

export interface UpdateOpportunityImage {
  id: number
  image: File
}
