import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed, type ComputedRef, toValue } from 'vue'

import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { useWebjasperToast } from '@/core/infra/helpers/toast'
import { HttpClient } from '@/core/infra/http-client'

import type { ContractResponse } from '../../contracts-and-management/model/models/contracts-management'

export const NegotiationTradeService = {
  list: async () => {
    try {
      const { data } = await HttpClient.get('/trade/negotiation')
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  create: async (body: CreateNegotiation) => {
    const supplier = {
      group_1: body.supplier.group_1,
      group_2: body.supplier?.group_2,
      group_3: body.supplier?.group_3
    }

    const products = {
      group_1: body.products?.group_1,
      group_2: body.products?.group_2,
      group_3: body.products?.group_3
    }

    const formData = new FormData()

    const bodyKeys = Object.keys(body) as Array<keyof CreateNegotiation>

    bodyKeys.forEach((key) => {
      const value = body[key]
      if (key === 'products' || key === 'supplier' || typeof value === 'object' || !value) return
      formData.append(key, `${value}`)
    })

    supplier.group_1.forEach(({ label, value }, index) => {
      formData.append(`supplier[group_1][${index}][id]`, `${value}`)
      formData.append(`supplier[group_1][${index}][name]`, label)
    })
    supplier?.group_2?.forEach(({ label, value }, index) => {
      formData.append(`supplier[group_2][${index}][id]`, `${value}`)
      formData.append(`supplier[group_2][${index}][name]`, label)
    })
    supplier?.group_3?.forEach(({ label, value }, index) => {
      formData.append(`supplier[group_3][${index}][id]`, `${value}`)
      formData.append(`supplier[group_3][${index}][name]`, label)
    })
    products?.group_1?.forEach(({ label, value }, index) => {
      formData.append(`products[group_1][${index}][product_client_id]`, `${value}`)
      formData.append(`products[group_1][${index}][name]`, label)
    })
    products?.group_2?.forEach(({ label, value }, index) => {
      formData.append(`products[group_2][${index}][product_client_id]`, `${value}`)
      formData.append(`products[group_2][${index}][name]`, label)
    })
    products?.group_3?.forEach(({ label, value }, index) => {
      formData.append(`products[group_3][${index}][product_client_id]`, `${value}`)
      formData.append(`products[group_3][${index}][name]`, label)
    })
    formData.append('value', `${body.value}`)
    formData.append('trade_id', `${body.trade_id}`)
    if (body.image) {
      formData.append('image', body.image)
    }
    try {
      const { data } = await HttpClient.post('/trade/negotiation', formData)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  update: async (body: UpdateNegotiation) => {
    const supplier = {
      group_1: body.supplier.group_1,
      group_2: body.supplier?.group_2,
      group_3: body.supplier?.group_3
    }

    const products = {
      group_1: body.products?.group_1,
      group_2: body.products?.group_2,
      group_3: body.products?.group_3
    }

    const formData = new FormData()

    const bodyKeys = Object.keys(body) as Array<keyof CreateNegotiation>

    bodyKeys.forEach((key) => {
      const value = body[key]
      if (key === 'products' || key === 'supplier' || typeof value === 'object' || !value) return
      formData.append(key, `${value}`)
    })

    supplier.group_1.forEach(({ label, value }, index) => {
      formData.append(`supplier[group_1][${index}][id]`, `${value}`)
      formData.append(`supplier[group_1][${index}][name]`, label)
    })
    supplier?.group_2?.forEach(({ label, value }, index) => {
      formData.append(`supplier[group_2][${index}][id]`, `${value}`)
      formData.append(`supplier[group_2][${index}][name]`, label)
    })
    supplier?.group_3?.forEach(({ label, value }, index) => {
      formData.append(`supplier[group_3][${index}][id]`, `${value}`)
      formData.append(`supplier[group_3][${index}][name]`, label)
    })
    products?.group_1?.forEach(({ label, value }, index) => {
      formData.append(`products[group_1][${index}][product_client_id]`, `${value}`)
      formData.append(`products[group_1][${index}][name]`, label)
    })
    products?.group_2?.forEach(({ label, value }, index) => {
      formData.append(`products[group_2][${index}][product_client_id]`, `${value}`)
      formData.append(`products[group_2][${index}][name]`, label)
    })
    products?.group_3?.forEach(({ label, value }, index) => {
      formData.append(`products[group_3][${index}][product_client_id]`, `${value}`)
      formData.append(`products[group_3][${index}][name]`, label)
    })
    formData.append('value', `${body.value}`)
    formData.append('trade_id', `${body.trade_id}`)
    formData.append('_method', 'PATCH')

    try {
      const { data } = await HttpClient.post(`/trade/negotiation/${body.negotiationId}`, formData)

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  execute: async ({
    negotiationId,
    execution_comment,
    execution_image
  }: ExecuteTradeNegotiation) => {
    const formData = new FormData()
    formData.append('execution_image', execution_image)
    if (execution_comment) {
      formData.append('execution_comment', execution_comment)
    }

    try {
      const { data } = await HttpClient.post(
        `/trade/negotiation/${negotiationId}/execute`,
        formData
      )

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  updateStatus: async (body: UpdateStatus) => {
    const formData = new FormData()
    formData.append('is_canceled', `${body.status}`)
    formData.append('_method', 'PATCH')

    try {
      const { data } = await HttpClient.post(`/trade/negotiation/${body.negotiationId}`, formData)

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  get: async (tradeId: number) => {
    try {
      const { data } = await HttpClient.get<{ data: Negotiation[] }>(
        `/trade/negotiation/${tradeId}`
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  delete: async (negotiationId: number) => {
    try {
      const { data } = await HttpClient.delete(`/trade/negotiation/${negotiationId}`)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  allDatesNegotiation: async (tradeId?: number) => {
    try {
      const { data } = await HttpClient.get(`/trade/negotiation/${tradeId}/trading-dates`)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}

export const BatchNegotiationService = {
  create: async (body: CreateBatchNegotiation) => {
    const supplier = {
      group_1: body.supplier.group_1
    }

    const products = {
      group_1: body.products?.group_1
    }

    const formData = new FormData()

    const bodyKeys = Object.keys(body) as Array<keyof CreateBatchNegotiation>

    bodyKeys.forEach((key) => {
      const value = body[key]
      if (key === 'products' || key === 'supplier' || typeof value === 'object' || !value) return
      formData.append(key, `${value}`)
    })

    supplier.group_1.forEach(({ label, value }, index) => {
      formData.append(`supplier[group_1][${index}][id]`, `${value}`)
      formData.append(`supplier[group_1][${index}][name]`, label)
    })
    products.group_1?.forEach(({ label, value }, index) => {
      formData.append(`products[group_1][${index}][product_client_id]`, `${value}`)
      formData.append(`products[group_1][${index}][name]`, label)
    })
    body.stores.forEach((store, index) => {
      formData.append(`stores[${index}]`, `${store}`)
    })
    if (body.image) {
      formData.append('image', body.image)
    }

    try {
      const { data } = await HttpClient.post(
        `/trade/negotiation/${body.key_id}/batch-negotiation`,
        formData
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  getBatchNegotiationOptions: async (keyId?: string) => {
    try {
      const { data } = await HttpClient.get<{
        data: {
          category: string
          classification: {
            id: number
            value: number
            name: string
          }
          stores: { name: string; id: number }[]
        }
      }>(`/trade/${keyId}/batch-negotiation-data`)

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}

interface Negotiation {
  id: number
  user_id: number
  trade_id: number
  trade: {
    id: number
    key_id: string
    user_id: number
    classification_id: number
    eixo_x: string
    eixo_y: string
    width: string
    height: string
    text: string
    classification: string
    category: string
    store: string
    status: string
    store_floor: number
    shape: string
    border: string
    category_id: number
    store_id: number
  }
  value: number
  supplier: {
    group_1: { id: string; name: string }[]
    group_2?: { id: string; name: string }[]
    group_3?: { id: string; name: string }[]
  }
  products: {
    group_1: { product_client_id: string; name: string }[]
    group_2?: { product_client_id: string; name: string }[]
    group_3?: { product_client_id: string; name: string }[]
  }
  initial_trading_date: string
  trading_end_date: string
  initial_assembly_date: string
  final_assembly_date: string
  is_image_status: boolean
  observation: string
  approval_status: string | null
  comment: string | null
  feedback: string | null
  is_canceled: boolean
  items: {
    group_1: string[]
    group_2?: string[]
    group_3?: string[]
  }
  store_ids: string[]
  contract: ContractResponse
}
export interface ExecuteTradeNegotiation {
  negotiationId: number
  execution_image: File
  execution_comment?: string
}

export const NegotiationTradeHooks = {
  useGetNegotiations: () => {
    return useQuery({
      queryKey: ['negotiations'],
      queryFn: NegotiationTradeService.list
    })
  },
  useGetNegotiatioByTradeId: (params: ComputedRef<number>) => {
    return useQuery({
      queryKey: ['negotiation', params],
      queryFn: () => NegotiationTradeService.get(toValue(params)),
      enabled: () => {
        return !!toValue(params)
      }
    })
  },
  useCreateNegotiation: () => {
    const queryClient = useQueryClient()
    const { success, error } = useWebjasperToast()

    return useMutation({
      mutationFn: NegotiationTradeService.create,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['negotiation'] })
        queryClient.invalidateQueries({ queryKey: ['trade'] })
        success(`Negociação criada com sucesso!`)
      },
      onError: () => {
        error(`Erro ao criar a negociação!`)
      }
    })
  },
  useUpdateNegotiation: () => {
    const queryClient = useQueryClient()
    const { success } = useWebjasperToast()

    return useMutation({
      mutationFn: NegotiationTradeService.update,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['negotiation'] })
        queryClient.invalidateQueries({ queryKey: ['trade'] })
        success(`Negociação editada com sucesso!`)
      }
    })
  },
  useExecuteNegotiation: () => {
    const queryClient = useQueryClient()
    const { success } = useWebjasperToast()

    return useMutation({
      mutationFn: NegotiationTradeService.execute,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['negotiation'] })
        queryClient.invalidateQueries({ queryKey: ['trade'] })
        success(`Negociação editada com sucesso!`)
      }
    })
  },
  useUpdateStatusNegotiation: () => {
    const queryClient = useQueryClient()
    const { success } = useWebjasperToast()
    return useMutation({
      mutationFn: NegotiationTradeService.updateStatus,
      onSuccess: (_, { status }) => {
        queryClient.invalidateQueries({ queryKey: ['negotiation'] })
        queryClient.invalidateQueries({ queryKey: ['trade'] })
        success(`Negociação ${status === 0 ? 'ativada' : 'cancelada'} com sucesso`)
      }
    })
  },
  useDelete: () => {
    const queryClient = useQueryClient()
    const { success } = useWebjasperToast()

    return useMutation({
      mutationFn: NegotiationTradeService.delete,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['negotiation'] })
        queryClient.invalidateQueries({ queryKey: ['trade'] })
        success(`Negociação excluida com sucesso!`)
      }
    })
  },
  useGetAllDatesNegotiations: (params: ComputedRef<AllDatesNegotiationsParams>) => {
    return useQuery({
      queryKey: ['all-dates-negotiations', params],
      queryFn: () => {
        const { tradeId } = toValue(params)
        return NegotiationTradeService.allDatesNegotiation(tradeId)
      },
      enabled: computed(() => !!params.value.tradeId)
    })
  }
}

export const BatchNegotiationHooks = {
  useGetBatchNegotiationOptions: (params: ComputedRef<string | undefined>) => {
    return useQuery({
      queryKey: ['batch-negotiation-options', params],
      queryFn: () => BatchNegotiationService.getBatchNegotiationOptions(toValue(params)),
      enabled: () => {
        return !!toValue(params)
      }
    })
  },
  useCreateNegotiation: () => {
    //const queryClient = useQueryClient()
    const { success } = useWebjasperToast()

    return useMutation({
      mutationFn: BatchNegotiationService.create,
      onSuccess: () => {
        //queryClient.invalidateQueries({ queryKey: ['negotiation'] })
        success(`Negociação criada com sucesso!`)
      }
    })
  }
}

export interface CreateNegotiation {
  trade_id: number
  value: number
  initial_trading_date: string
  trading_end_date: string
  initial_assembly_date?: string
  final_assembly_date?: string
  observation?: string
  supplier: {
    group_1: { label: string; value: string }[]
    group_2?: { label: string; value: string }[]
    group_3?: { label: string; value: string }[]
  }
  products?: {
    group_1?: { label: string; value: string }[]
    group_2?: { label: string; value: string }[]
    group_3?: { label: string; value: string }[]
  }
  image?: File
}

export interface CreateBatchNegotiation {
  key_id: string
  value: number
  initial_trading_date: string
  trading_end_date: string
  initial_assembly_date?: string
  final_assembly_date?: string
  observation?: string
  supplier: {
    group_1: { label: string; value: string }[]
    group_2?: { label: string; value: string }[]
    group_3?: { label: string; value: string }[]
  }
  products?: {
    group_1?: { label: string; value: string }[]
    group_2?: { label: string; value: string }[]
    group_3?: { label: string; value: string }[]
  }
  image?: File
  stores: number[]
}

export interface UpdateNegotiation extends CreateNegotiation {
  negotiationId: number
}

export interface UpdateStatus {
  negotiationId: number
  status: 1 | 0
}

export interface UpdateNegotiationStatus {
  is_canceled: boolean
  negotiationId: number
}

export interface NegotiationTradeDate {
  initial_trading_date: string
  trading_end_date: string
}

export interface AllDatesNegotiation {
  tradeId: number
  data: NegotiationTradeDate[]
}

export interface AllDatesNegotiationsParams {
  tradeId: number | undefined
}
