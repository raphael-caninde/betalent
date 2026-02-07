export interface Company {
  id: string
  createdAt: string
  updatedAt: string
  deletedAt: string | null
  name: string
  cnpj: string
  phone: string
  email: string
  description: string | null
}

export interface CreateCompanyPayload {
  name: string
  cnpj: string
  phone: string
  email: string
  description?: string
}

export type UpdateCompanyPayload = Partial<CreateCompanyPayload>

interface ApiResponse<T> {
  data: T
  statusCode: number
}

export type ApiCompaniesListResponse = ApiResponse<Company[]>

export type ApiSingleCompanyResponse = ApiResponse<Company>

export interface ApiDeleteResponse {
  message: string
  statusCode: number
}
