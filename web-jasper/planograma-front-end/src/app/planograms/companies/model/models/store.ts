export interface CompanyFlag {
  id: number
  name: string
  image: string
  isActive: boolean
  createdAt: string
}

export interface CompanyAddress {
  id: number
  street: string
  number: string
  complement: string
  neighborhood: string
  city: string
  state: string
  country: string
  postalCode: string
}

export interface CompanyStore {
  id: number
  flagId: string
  addressId: string
  email: string
  name: string
  cnpj: string
  isActive: boolean
  flag: CompanyFlag
  address: CompanyAddress
  codeErp: string
}

export interface CompanyStoreQueryParams {
  currentPage?: number
  perPage?: number
  search?: string
  orderBy?: string
  orderDirection?: string
  page?: number
  paginate?: boolean
}

export interface CompanyCreateStoreData {
  flagId?: number
  codeERP: string
  cnpj: string
  name: string
  email: string
  street: string
  number: string
  neighborhood: string
  city: string
  state: string
  postalCode: string
  complement?: string
}

export interface CompanyUpdateStoreData extends CompanyCreateStoreData {
  id: number
}

export function storeFromJson(json: Record<string, any>): CompanyStore {
  return {
    id: json.id,
    flagId: json.flag_id,
    addressId: json.address_id,
    name: json.name,
    email: json.email,
    cnpj: json.cnpj,
    isActive: json.is_active,
    address: {
      id: json.address?.id,
      street: json.address?.street,
      number: json.address?.number,
      complement: json.address?.complement,
      neighborhood: json.address?.neighborhood,
      city: json.address?.city,
      state: json.address?.state,
      country: json.address?.country,
      postalCode: json.address?.postal_code
    },
    flag: {
      id: json.flag?.id,
      name: json.flag?.name,
      image: json.flag?.image,
      isActive: json.flag?.is_active,
      createdAt: json.flag?.created_at
    },
    codeErp: json.code_erp
  }
}
