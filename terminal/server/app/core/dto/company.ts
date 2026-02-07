export interface CompanyDTO {
  name: string
  cnpj: string
  phone?: string
  email?: string
  description?: string
}

export interface UpdateCompanyDTO extends CompanyDTO {
  id: string
}
