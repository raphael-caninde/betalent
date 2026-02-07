export interface AgencyRequestForm {
  name: string
  businessName: string
  cnpj: string
  email: string
}

export interface AgencyResponseList {
  id: number
  name: string
  cnpj: string
  email: string
  isActive: boolean
}

export function AgencyListFromJson(json: Record<string, any>): AgencyResponseList {
  return {
    id: json.id,
    name: json.name,
    cnpj: json.cnpj,
    email: json.email,
    isActive: json.is_active
  }
}
export interface AgencyParams {
  search?: string
  currentPage?: number
  perPage?: number
  orderBy?: string
  orderDirection?: string
}

export interface AgencyChangeStatusParams {
  agencyId: number
  isActive: boolean
  agencyName: string
}

export interface AgencyDeleteParams {
  agencyId: number
  agencyName: string
}
