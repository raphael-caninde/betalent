export interface CompanyGroup {
  id: string
  name: string
  isActive: boolean
}

export interface CompanyCreateGroupData {
  name: string
}

export interface CompanyGroupQueryParams {
  currentPage?: number
  perPage?: number
  search?: string
  orderBy?: string
  orderDirection?: string
  page?: number
}

export function groupFromJson(json: Record<string, any>): CompanyGroup {
  return {
    id: json.id,
    name: json.name,
    isActive: json.is_active
  }
}
