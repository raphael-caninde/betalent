import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { useWebjasperToast } from '@/core/infra/helpers/toast'
import { HttpClientWithoutTenant } from '@/core/infra/http-client'
import { useFormatQueryParams } from '@/core/model/hooks/use-format-query-params'
import { metaFromJson } from '@/core/model/models/meta'

import type { CompanySupports } from '../../companies/model/models/company'

export const CompanyService = {
  webjasper: {
    list: async (queryParams: CompanyQueryParams) => {
      const queryParamsFormatted = useFormatQueryParams(queryParams)
      try {
        const { data } = await HttpClientWithoutTenant.get<{
          data: CompanyResponse[]
          meta: Record<any, any>
        }>('/company', {
          params: { ...queryParamsFormatted }
        })

        const companyFormatted = data.data.map((company) => {
          return companyFromJson(company)
        })

        const metaFormatted = metaFromJson(data?.meta)

        return { data: companyFormatted, meta: metaFormatted }
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    create: async (body: CreateCompanyBody) => {
      const formData = new FormData()
      const fieldMappings: Record<string, string> = {
        businessName: 'business_name',
        postalCode: 'postal_code',
        responsiblePerson: 'responsible_person',
        storeCount: 'store_count',
        userCount: 'user_count'
      }

      Object.entries(body).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          const fieldName = fieldMappings[key] || key

          if (Array.isArray(value)) {
            value.forEach((v) => formData.append(`${fieldName}[]`, v))
          } else {
            formData.append(fieldName, value)
          }
        }
      })

      try {
        const { data } = await HttpClientWithoutTenant.post('/company', formData, {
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
    updateCompanyStatus: async ({ companyId, status }: { companyId: number; status: boolean }) => {
      try {
        const { data } = await HttpClientWithoutTenant.patch(`/company/${companyId}/status`, {
          is_active: status
        })

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    }
  }
}

export const CompanyHooks = {
  webjasper: {
    useGetCompanies: (params: ComputedRef<CompanyQueryParams>) => {
      return useQuery({
        queryKey: ['webjasper-company', params],
        queryFn: () => CompanyService.webjasper.list(toValue(params))
      })
    },
    useCreateCompany: () => {
      const { success, error: errorMessage } = useWebjasperToast()
      const queryClient = useQueryClient()

      return useMutation({
        mutationFn: CompanyService.webjasper.create,
        onSuccess: (_, { businessName }) => {
          success(`A empresa ${businessName}, foi cadastrada com sucesso.`, 'Empresa cadastrada!')
          queryClient.invalidateQueries({ queryKey: ['webjasper-company'] })
        },
        onError: (error: Error) => {
          errorMessage(error.message, 'Erro ao cadastrar empresa')
        }
      })
    },
    useUpdateStatus: () => {
      const { success } = useWebjasperToast()
      return useMutation({
        mutationFn: CompanyService.webjasper.updateCompanyStatus,
        onSuccess: (_, { status }) => {
          success(
            `Status ${status ? 'ativado' : 'desativado'} com secesso`,
            `Status ${status ? 'Ativado' : 'Desativado'}`
          )
        }
      })
    }
  }
}

interface CreateCompanyBody {
  name: string
  businessName: string
  responsiblePerson: string
  phone: string
  cnpj: string
  email: string
  storeCount: string
  userCount: string
  image: File
  street: string
  number: string
  neighborhood: string
  city: string
  state: string
  postalCode: string
  complement: string
}

interface CompanyQueryParams {
  perPage?: number
  page?: number
  orderBy?: string
  orderDirection?: 'asc' | 'desc' | ''
  search?: string
  paginate?: boolean
}

interface CompanyResponse {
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
    id: number
    company_id: number
    street: string
    number: string
    complement: null
    neighborhood: string
    city: string
    state: string
    country: string
    postal_code: string
  }
}

interface Company {
  id: number
  name: string
  cnpj: string
  email: string
  isActive: boolean
  businessName: string
  responsiblePerson: string
  phone: string
  image: string
  storeCount: string
  userCount: string
  createdAt: string
  address: {
    id: number
    companyId: number
    street: string
    number: string
    complement: null
    neighborhood: string
    city: string
    state: string
    country: string
    postalCode: string
  }
  supports: CompanySupports[]
}

export function companyFromJson(json: Record<string, any>): Company {
  return {
    id: json.id,
    name: json.name,
    cnpj: json.cnpj,
    email: json.email,
    isActive: !!json.is_active,
    businessName: json.business_name,
    responsiblePerson: json.responsible_person,
    phone: json.phone,
    image: json.image,
    storeCount: json.store_count,
    userCount: json.user_count,
    createdAt: json.created_at,
    address: {
      id: json?.address?.id,
      companyId: json?.address?.company_id,
      street: json?.address?.street,
      number: json?.address?.number,
      complement: json?.address?.complement,
      neighborhood: json?.address?.neighborhood,
      city: json?.address?.city,
      state: json?.address?.state,
      country: json?.address?.contry,
      postalCode: json?.address?.postal_code
    },
    supports: json?.supports
  }
}
