import type { Meta } from '@/core/model/models/meta'

import { getErrorFromAxios } from '../helpers/get-error-from-axios'
import { HttpClient, HttpClientWithoutTenant } from '../http-client'

export const CompanyService = {
  list: async (companyId?: number | undefined) => {
    try {
      const response = await HttpClient.get<{ data: ClientCompanyResponse }>(`/company`, {
        params: { company_id_webjasper: companyId }
      })
      return response.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  listAdmin: async ({
    perPage,
    companyId,
    paginate
  }: {
    perPage: number
    companyId: number
    paginate?: boolean
  }) => {
    try {
      const response = await HttpClientWithoutTenant.get<ListCompanysResponse>(`/company`, {
        params: {
          per_page: perPage,
          company_id: companyId,
          paginate
        }
      })

      return response.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  listFilter: async () => {
    try {
      const response = await HttpClientWithoutTenant.get<ListCompanysResponse>(`/company`, {
        params: {
          paginate: false
        }
      })
      return response.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  total: async () => {
    try {
      const response = await HttpClientWithoutTenant.get<{ total: number }>(`/company/total`)
      return response.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}

export interface ListCompanysResponse {
  data: { id: number; name: string }[]
  meta: Meta
}

export interface ClientCompanyResponse {
  id: number
  name: string
  cnpj: string
  email: string
  is_active: number
  business_name: string | null
  responsible_person: string | null
  phone: string | null
  image: string | null
  store_count: string | null
  user_count: string | null
  created_at: Date | null
  address: {
    id: number
    company_id: number
    street: string
    number: string | null
    complement: string | null
    neighborhood: string
    city: string
    state: string
    country: string
    postal_code: string
  }
}
