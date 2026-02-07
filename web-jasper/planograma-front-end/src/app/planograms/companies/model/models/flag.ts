export interface CompanyFlag {
  id: number
  name: string
  image: string
  isActive: boolean
  createdAt: string
}

export interface CompanyFlagQueryParams {
  currentPage?: number
  perPage?: number
  search?: string
  orderBy?: string
  orderDirection?: string
  page?: number
}

export interface CompanyFlagData {
  name: string
  image: string | null
}

export interface CompanyCreateFlagData {
  name: string
  image: File
}

export interface CompanyUpdateFlagData {
  id: number
  name: string
}

export interface CompanyUpdateFlagImageData {
  id: number
  image: File
}

export function flagFromJson(json: Record<string, any>): CompanyFlag {
  return {
    id: json.id,
    name: json.name,
    image: json.image,
    isActive: json.is_active,
    createdAt: json.created_at
  }
}
