import type { GenericTableParams } from '@/core/components/news/types'

export interface CreateReceveingEmailTenant {
  email: string
  storeId: number
  category: string
  name: string
}

export interface CreateReceveingEmailWebjasper extends CreateReceveingEmailTenant {
  companyId: number
}

export interface GetReceveingEmailParams extends GenericTableParams {
  storeId?: number
  companyId?: number
}

export interface ReceveingEmailtList {
  id: string
  storeId: string
  category: string
  email: string
  isActive: boolean
  createdAt: string
  name: string
  store: {
    id: string
    flagId: string
    isActive: boolean
    addressId: string
    name: string
    cnpj: string
    email: string
    codeErp: string
    flag: {
      id: string
      name: string
      image: string
      isActive: boolean
      createdAt: string
    }
    address: {
      id: string
      street: string
      number: string
      complement: string
      neighborhood: string
      city: string
      state: string
      country: string
      postalCode: string
    }
  }
}

export function ReceveingEmailFromJson(json: Record<string, any>): ReceveingEmailtList {
  return {
    id: json.id,
    storeId: json.store_id,
    category: json.category,
    email: json.email,
    isActive: json.is_active,
    createdAt: json.created_at,
    name: json.name,
    store: json.store
      ? {
          id: json.store.id,
          flagId: json.store.flag_id,
          isActive: json.store.is_active,
          addressId: json.store.address_id,
          name: json.store.name,
          cnpj: json.store.cnpj,
          email: json.store.email,
          codeErp: json.store.code_erp,
          flag: json.store.flag
            ? {
                id: json.store.flag.id,
                name: json.store.flag.name,
                image: json.store.flag.image,
                isActive: json.store.flag.is_active,
                createdAt: json.store.flag.created_at
              }
            : {
                id: '',
                name: '',
                image: '',
                isActive: false,
                createdAt: ''
              },
          address: json.store.address
            ? {
                id: json.store.address.id,
                street: json.store.address.street,
                number: json.store.address.number,
                complement: json.store.address.complement,
                neighborhood: json.store.address.neighborhood,
                city: json.store.address.city,
                state: json.store.address.state,
                country: json.store.address.country,
                postalCode: json.store.address.postal_code
              }
            : {
                id: '',
                street: '',
                number: '',
                complement: '',
                neighborhood: '',
                city: '',
                state: '',
                country: '',
                postalCode: ''
              }
        }
      : {
          id: '',
          flagId: '',
          isActive: false,
          addressId: '',
          name: '',
          cnpj: '',
          email: '',
          codeErp: '',
          flag: {
            id: '',
            name: '',
            image: '',
            isActive: false,
            createdAt: ''
          },
          address: {
            id: '',
            street: '',
            number: '',
            complement: '',
            neighborhood: '',
            city: '',
            state: '',
            country: '',
            postalCode: ''
          }
        }
  }
}

export interface ActiveReceveingEmail {
  companyId: number
  stockoutEmailId: number
  email: string
}

export interface DisableReceveingEmail extends ActiveReceveingEmail {}

export interface DeleteReceveingEmail extends ActiveReceveingEmail {}
