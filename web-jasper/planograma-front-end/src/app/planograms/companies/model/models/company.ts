export interface CompanyAddress {
  id: number
  companyId: number
  street: string
  number: string
  complement: string
  neighborhood: string
  city: string
  state: string
  country: string
  postalCode: string
}

export interface CompanySupports {
  id: number
  name: string
}

export interface Company {
  id: number
  name: string
  cnpj: string
  email: string
  isActive: number
  businessName: string
  responsiblePerson: string
  phone: string
  image: string
  storeCount: string
  userCount: string
  createdAt: string
  street: string
  number: string
  complement: string
  neighborhood: string
  city: string
  state: string
  country: string
  postalCode: string
  selectedSupports: CompanySupports[]
}

export function companyFromJson(json: Record<string, any>): Company {
  return {
    id: json.id,
    name: json.name,
    cnpj: json.cnpj,
    email: json.email,
    isActive: json.is_active,
    businessName: json.business_name,
    responsiblePerson: json.responsible_person,
    phone: json.phone,
    image: json.image,
    storeCount: json.store_count,
    userCount: json.user_count,
    createdAt: json.created_at,
    street: json.address?.street,
    number: json.address?.number,
    complement: json.address?.complement,
    neighborhood: json.address?.neighborhood,
    city: json.address?.city,
    state: json.address?.state,
    country: json.address?.country,
    postalCode: json.address?.postal_code,
    selectedSupports: json.supports
  }
}

export interface CompanyUpdateData {
  name?: string
  cnpj?: string
  email?: string
  isActive?: number
  businessName?: string
  responsiblePerson?: string
  phone?: string
  image?: string
  storeCount?: string
  userCount?: string
  createdAt?: string
  street?: string
  number?: string
  complement?: string
  neighborhood?: string
  city?: string
  state?: string
  country?: string
  postalCode?: string
  selectedSupports?: CompanySupports[]
  supportsIds?: number[]
}

export interface UpdateCompanyImageData {
  image: File
}
