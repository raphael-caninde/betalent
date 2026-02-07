import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient, HttpClientWithoutTenant } from '@/core/infra/http-client'

import {
  type Company,
  companyFromJson,
  type CompanySupports,
  type CompanyUpdateData,
  type UpdateCompanyImageData
} from '../model/models/company.js'

export const CompanyService = {
  getCompanyWebJasper: async (companyId: number) => {
    try {
      const { data } = await HttpClientWithoutTenant.get<{ data: Company }>(`/company/${companyId}`)
      return { data: companyFromJson(data.data) }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  getCompanyTenant: async () => {
    try {
      const { data } = await HttpClient.get<{ data: CompanyTenantResponse }>('/company')

      const dataFormatted = companyTenantFromJson(data.data)

      return { data: dataFormatted }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  deleteCompany: async (companyId: number) => {
    try {
      const { data } = await HttpClientWithoutTenant.delete(`/company/${companyId}`)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  updateCompanyWebjasper: async (companyId: number, companyData: CompanyUpdateData) => {
    try {
      const { data } = await HttpClientWithoutTenant.patch(`/company/${companyId}`, {
        business_name: companyData.businessName,
        responsible_person: companyData.responsiblePerson,
        store_count: Number(companyData.storeCount),
        user_count: Number(companyData.userCount),
        postal_code: companyData.postalCode,
        name: companyData.name,
        cnpj: companyData.cnpj,
        email: companyData.email,
        phone: companyData.phone,
        street: companyData.street,
        number: companyData.number,
        neighborhood: companyData.neighborhood,
        city: companyData.city,
        state: companyData.state,
        complement: companyData.complement,
        user_id: companyData.selectedSupports?.map((support) => support.id)
      })
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  updateCompanyTenant: async (body: UpdateCompanyTenant) => {
    const {
      postalCode: postal_code,
      responsiblePerson: responsible_person,
      storeCount: store_count,
      userCount: user_count,
      businessName: business_name,
      ...rest
    } = body

    const bodyFormatted = {
      postal_code,
      responsible_person,
      store_count: Number(store_count),
      user_count: Number(user_count),
      business_name,
      ...rest
    }

    try {
      const { data } = await HttpClient.patch('/company', bodyFormatted)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  updateCompanyImageWebjasper: async (companyId: number, companyData: UpdateCompanyImageData) => {
    try {
      const formData = new FormData()
      formData.append('image', companyData.image)

      const { data } = await HttpClientWithoutTenant.post(`/company/${companyId}/image`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  updateCompanyImageTenant: async (companyData: UpdateCompanyImageData) => {
    try {
      const formData = new FormData()
      formData.append('image', companyData.image)

      const { data } = await HttpClient.post(`/company/image`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}

export function companyTenantFromJson(json: CompanyTenantResponse): CompanyTenant {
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
    street: json.address.street,
    number: json.address.number,
    complement: json.address.complement,
    neighborhood: json.address.neighborhood,
    city: json.address.city,
    state: json.address.state,
    country: json.address.country,
    postalCode: json.address.postal_code,
    selectedSupports: json.supports
  }
}

export interface CompanyTenantResponse {
  id: number
  name: string
  cnpj: string
  email: string
  is_active: number
  business_name: string
  responsible_person: string
  phone: string
  image: string
  store_count: string
  user_count: string
  created_at: string
  address: {
    street: string
    number: string
    complement: string
    neighborhood: string
    city: string
    state: string
    country: string
    postal_code: string
  }
  supports: CompanySupports[]
}

export interface CompanyTenant {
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

export interface UpdateCompanyTenant {
  name?: string
  responsiblePerson?: string
  phone?: string
  email?: string
  storeCount?: string
  userCount?: string
  street?: string
  number?: string
  businessName?: string
  neighborhood?: string
  city?: string
  state?: string
  postalCode?: string
}
