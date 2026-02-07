import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed, type ComputedRef, toValue } from 'vue'

import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { useWebjasperToast } from '@/core/infra/helpers/toast'
import { HttpClient } from '@/core/infra/http-client'

export const CheckStandService = {
  list: async () => {
    try {
      const { data } = await HttpClient.get('/trade/negotiation')
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  create: async (body: CreateCheckStandNegotiation) => {
    const supplier = {
      group_1: body.supplier.group_1,
      group_2: body.supplier?.group_2,
      group_3: body.supplier?.group_3
    }

    const product = {
      group_1: body.product.group_1,
      group_2: body.product?.group_2,
      group_3: body.product?.group_3
    }

    const formData = new FormData()

    const bodyKeys = Object.keys(body) as Array<keyof CreateCheckStandNegotiation>

    bodyKeys.forEach((key) => {
      const value = body[key]
      if (key === 'product' || key === 'supplier' || typeof value === 'object') return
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
    product.group_1?.forEach(({ label, value }, index) => {
      formData.append(`product[group_1][${index}][product_client_id]`, `${value}`)
      formData.append(`product[group_1][${index}][name]`, label)
    })
    product?.group_2?.forEach(({ label, value }, index) => {
      formData.append(`product[group_2][${index}][product_client_id]`, `${value}`)
      formData.append(`product[group_2][${index}][name]`, label)
    })
    product?.group_3?.forEach(({ label, value }, index) => {
      formData.append(`product[group_3][${index}][product_client_id]`, `${value}`)
      formData.append(`product[group_3][${index}][name]`, label)
    })
    formData.append('value', `${body.value}`)
    if (body.image) {
      formData.append('file', body.image)
    }

    const supplierFomartted = {
      group_1: body.supplier.group_1.map(({ label, value }) => {
        return { id: value, name: label }
      }),
      group_2: body.supplier?.group_2?.map(({ label, value }) => {
        return { id: value, name: label }
      }),
      group_3: body.supplier?.group_3?.map(({ label, value }) => {
        return { id: value, name: label }
      })
    }

    const productsFormatted = {
      group_1: body.product?.group_1?.map(({ label, value }) => {
        return { product_client_id: value, name: label }
      }),
      group_2: body.product?.group_2?.map(({ label, value }) => {
        return { product_client_id: value, name: label }
      }),
      group_3: body.product?.group_3?.map(({ label, value }) => {
        return { product_client_id: value, name: label }
      })
    }

    try {
      const { data } = await HttpClient.post(
        '/trade/check-stand',
        body.image
          ? formData
          : {
              ...body,
              supplier: supplierFomartted,
              product: productsFormatted
            }
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  updateNegotiation: async (body: UpdateCheckStandNegotiation) => {
    const supplier = {
      group_1: body.supplier.group_1,
      group_2: body.supplier?.group_2,
      group_3: body.supplier?.group_3
    }

    const product = {
      group_1: body.product.group_1,
      group_2: body.product?.group_2,
      group_3: body.product?.group_3
    }

    const formData = new FormData()

    const bodyKeys = Object.keys(body) as Array<keyof UpdateCheckStandNegotiation>

    bodyKeys.forEach((key) => {
      const value = body[key]
      if (key === 'product' || key === 'supplier' || typeof value === 'object' || !value) return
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

    product?.group_1?.forEach(({ label, value }, index) => {
      formData.append(`product[group_1][${index}][product_client_id]`, `${value}`)
      formData.append(`product[group_1][${index}][name]`, label)
    })
    product?.group_2?.forEach(({ label, value }, index) => {
      formData.append(`product[group_2][${index}][product_client_id]`, `${value}`)
      formData.append(`product[group_2][${index}][name]`, label)
    })
    product?.group_3?.forEach(({ label, value }, index) => {
      formData.append(`product[group_3][${index}][product_client_id]`, `${value}`)
      formData.append(`product[group_3][${index}][name]`, label)
    })

    formData.append('value', `${body.value}`)
    if (body.image) {
      formData.append('file', body.image)
    }
    formData.append('_method', 'PATCH')

    try {
      const { data } = await HttpClient.post(`/trade/check-stand/${body.negotiation_id}`, formData)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  createMiniGondola: async (body: CreateMiniGondola) => {
    try {
      const { data } = await HttpClient.post('/trade/check-stand/mini-shelf', body)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  updateMiniGondola: async ({ mini_gondola_id, ...body }: UpdateMiniGondola) => {
    try {
      const { data } = await HttpClient.patch(
        `/trade/check-stand/mini-shelf/${mini_gondola_id}`,
        body
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  listMiniGondolas: async () => {
    try {
      const { data } = await HttpClient.get<{ data: MiniGondolasResponse[] }>(
        '/trade/check-stand/mini-shelf/index'
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  deleteNegotiation: async (negotiationId: number) => {
    try {
      const { data } = await HttpClient.delete(`/trade/check-stand/${negotiationId}`)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  listNegotiations: async ({ mini_shelf_id, shelf_id }: ListCheckStandNegotiationsParams) => {
    try {
      const { data } = await HttpClient.get<{ data: CheckStandNegotiationsResponse[] }>(
        '/trade/check-stand/index',
        {
          params: {
            shelf_id,
            mini_shelf_id,
            paginate: false
          }
        }
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  getNegotiation: async (negotiationdId?: number) => {
    try {
      const { data } = await HttpClient.get<{ data: NegotiationResponse }>(
        `/trade/check-stand/${negotiationdId}`
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  executeNegotiation: async ({
    negotiationId,
    execution_comment,
    image
  }: ExecuteCheckStandNegotiation) => {
    try {
      const formData = new FormData()
      formData.append('execution_image', image)
      if (execution_comment) {
        formData.append('execution_comment', execution_comment)
      }

      const { data } = await HttpClient.post(
        `/trade/check-stand/${negotiationId}/execute`,
        formData
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  validateExecution: async ({ id, ...body }: ValidateExecution) => {
    try {
      const data = await HttpClient.patch(`/trade/check-stand/executions/${id}/validate`, body)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  allStoresAndMiniShelfNegotiations: async (storeId?: number, miniShelfId?: number) => {
    try {
      const { data } = await HttpClient.get(
        `/trade/check-stand/stores/${storeId}/mini-shelves/${miniShelfId}/trading‑dates`
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  deleteMiniGondola: async (miniGondolaId: number) => {
    try {
      const { data } = await HttpClient.delete(`/trade/check-stand/mini-shelf/${miniGondolaId}`)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
export interface ValidateExecution {
  id: number
  status: 'validated' | 'rejected'
  validation_comment?: string
}

export const CheckStandHooks = {
  useCreateNegotiation: () => {
    const queryClient = useQueryClient()
    const { success, error } = useWebjasperToast()

    return useMutation({
      mutationFn: CheckStandService.create,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['check-stand-negotiations'] })
        queryClient.invalidateQueries({ queryKey: ['mini-gondolas'] })

        success(`Negociação de Check Stand criada com sucesso!`)
      },
      onError: (er: Error) => {
        error(er.message)
      }
    })
  },
  useUpdateNegotiation: () => {
    const queryClient = useQueryClient()
    const { success } = useWebjasperToast()

    return useMutation({
      mutationFn: CheckStandService.updateNegotiation,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['check-stand-negotiations'] })
        queryClient.invalidateQueries({ queryKey: ['mini-gondolas'] })

        success(`Negociação de Check Stand atualizada com sucesso!`)
      }
    })
  },
  useValidateExecution: () => {
    const queryClient = useQueryClient()
    const { success } = useWebjasperToast()

    return useMutation({
      mutationFn: CheckStandService.validateExecution,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['control'] })
        success(`x com sucesso!`)
      }
    })
  },
  useExecuteNegotiation: () => {
    const queryClient = useQueryClient()
    const { success } = useWebjasperToast()

    return useMutation({
      mutationFn: CheckStandService.executeNegotiation,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['check-stand-negotiations'] })
        queryClient.invalidateQueries({ queryKey: ['mini-gondolas'] })

        success(`Negociação de Check Stand executada com sucesso!`)
      }
    })
  },
  useCreateMiniGondola: () => {
    const queryClient = useQueryClient()
    const { success } = useWebjasperToast()

    return useMutation({
      mutationFn: CheckStandService.createMiniGondola,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['mini-gondolas'] })
        success(`Negociação de Check Stand criada com sucesso!`)
      }
    })
  },
  useUpdateMiniGondola: () => {
    const queryClient = useQueryClient()
    const { success } = useWebjasperToast()

    return useMutation({
      mutationFn: CheckStandService.updateMiniGondola,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['mini-gondolas'] })
        success(`Negociação de Check Stand criada com sucesso!`)
      }
    })
  },
  useDeleteNegotiation: () => {
    const queryClient = useQueryClient()
    const { success } = useWebjasperToast()

    return useMutation({
      mutationFn: CheckStandService.deleteNegotiation,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['check-stand-negotiations'] })
        queryClient.invalidateQueries({ queryKey: ['mini-gondolas'] })

        success(`Negociação deletada com sucesso!!`)
      }
    })
  },
  useGetNegotiations: (params: ComputedRef<ListCheckStandNegotiationsParams>) => {
    return useQuery({
      queryKey: ['check-stand-negotiations', params],
      queryFn: () => CheckStandService.listNegotiations(toValue(params))
    })
  },
  useGetNegotiationById: (negotiationId?: ComputedRef<number | undefined>) => {
    return useQuery({
      queryKey: ['check-stand-negotiation', negotiationId],
      queryFn: () => CheckStandService.getNegotiation(toValue(negotiationId))
    })
  },
  useGetMiniGondolas: () => {
    return useQuery({
      queryKey: ['mini-gondolas'],
      queryFn: CheckStandService.listMiniGondolas
    })
  },
  useGetAllStoresAndMiniShelfNegotiations: (
    params: ComputedRef<StoresAndMinishelfNegotiationParams>
  ) => {
    return useQuery({
      queryKey: ['all-stores-and-minishelf-negotiations', params],
      queryFn: () => {
        const { storeId, miniShelfId } = toValue(params)
        return CheckStandService.allStoresAndMiniShelfNegotiations(storeId, miniShelfId)
      },
      enabled: computed(() => !!params.value.storeId && !!params.value.miniShelfId)
    })
  },
  useDeleteMiniGondola: () => {
    const queryClient = useQueryClient()
    const { success } = useWebjasperToast()

    return useMutation({
      mutationFn: CheckStandService.deleteMiniGondola,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['mini-gondolas'] })
        success(`Negociação deletada com sucesso!!`)
      }
    })
  }
}

export interface NegotiationResponse {
  id: number
  mini_shelf_id: number
  shelf_id: number
  category: string
  store_id: number
  suppliers: string
  products: string
  value: string
  start_execution_date: string
  end_execution_date: string
  start_negotiation_date: string
  end_negotiation_date: string
  observations: string
  status: string
  files: null | string
  created_at: string
  updated_at: string
  deleted_at: null | string
  contract: {
    id: number
    buyer: string
    contract: string
    name: string
    is_pdf: false
    status: string
    responsibles: null | string
    signers: null | string
    type: string
    negotiation_type: string
    file: string
    file_url: string
    sent_for_signature_at: null | string
    signature_completed_at: null | string
  }
}

export interface ExecuteCheckStandNegotiation {
  negotiationId: number
  image: File
  execution_comment?: string
}
export interface MiniGondolasResponse {
  id: number
  shelf_position: 'back' | 'front' | 'center'
  structure_config: {
    width: number
    height: number
    color: string
    shelves: {
      height: number
      active: boolean
      position: number
    }[]
    active: boolean
  }[]
  shelves_config: {
    gondolaId: number
    shelves: {
      hasHooks: boolean
      hooksPerLine: number
      hooksPerColumn: number
      shelfId: number
      active: boolean
    }[]
    active: true
  }[]
  created_at: string
  updated_at: string
  name: string
}

export interface UpdateCheckStandNegotiation {
  negotiation_id: number
  mini_shelf_id: number
  category: string
  shelf_id: number
  store_id: number
  value: number
  start_execution_date?: string
  end_execution_date?: string
  start_negotiation_date: string
  end_negotiation_date: string
  observations?: string
  supplier: {
    group_1: { label: string; value: string }[]
    group_2?: { label: string; value: string }[]
    group_3?: { label: string; value: string }[]
  }
  product: {
    group_1?: { label: string; value: string }[]
    group_2?: { label: string; value: string }[]
    group_3?: { label: string; value: string }[]
  }
  image: File
}

export interface CreateCheckStandNegotiation {
  mini_shelf_id: number
  category: string
  shelf_id: number
  store_id: number
  value: number
  start_execution_date?: string
  end_execution_date?: string
  start_negotiation_date: string
  end_negotiation_date: string
  observations?: string
  supplier: {
    group_1: { label: string; value: string }[]
    group_2?: { label: string; value: string }[]
    group_3?: { label: string; value: string }[]
  }
  product: {
    group_1?: { label: string; value: string }[]
    group_2?: { label: string; value: string }[]
    group_3?: { label: string; value: string }[]
  }
  image?: File
  file_path?: string
}

export interface DuplicateCheckStandNegotiation {
  mini_shelf_id: number
  category: string
  shelf_id: number
  store_id: number
  value: number
  start_execution_date?: string
  end_execution_date?: string
  start_negotiation_date: string
  end_negotiation_date: string
  observations?: string
  supplier: {
    group_1: { label: string; value: string }[]
    group_2?: { label: string; value: string }[]
    group_3?: { label: string; value: string }[]
  }
  product: {
    group_1?: { label: string; value: string }[]
    group_2?: { label: string; value: string }[]
    group_3?: { label: string; value: string }[]
  }
  image?: File
  file_path?: string
}

interface CreateMiniGondola {
  name: string
  shelf_position: string
  structure_config: {
    width: number
    height: number
    color: string
    shelves: { height: number }[]
  }[]
  shelves_config: {
    gondolaId: number
    shelves: {
      shelfId?: number
      hasHooks: boolean
      hooksPerLine: number
      hooksPerColumn: number
    }[]
  }[]
}

interface UpdateMiniGondola {
  name?: string
  mini_gondola_id: number
  shelf_position: string
  structure_config: {
    width: number
    height: number
    color: string
    shelves: { height: number }[]
  }[]
  shelves_config: {
    gondolaId: number
    shelves: {
      shelfId?: number
      hasHooks: boolean
      hooksPerLine: number
      hooksPerColumn: number
    }[]
  }[]
}

export interface ListCheckStandNegotiationsParams {
  shelf_id?: number
  mini_shelf_id?: number
}

export interface CheckStandNegotiationsResponse {
  id: number
  mini_shelf_id: number
  shelf_id: number
  category: string
  store_id: number
  suppliers: string
  products: string
  value: string
  start_execution_date: null | string
  end_execution_date: null | string
  start_negotiation_date: string
  end_negotiation_date: string
  observations: string
  status: 'pending'
  file_path: null | string
  created_at: null | string
  updated_at: null | string
  deleted_at: null | string
}

export interface StoresAndMinishelfNegotiationDate {
  start_negotiation_date: string
  end_negotiation_date: string
}

export interface StoresAndMinishelfNegotiation {
  storeId: number
  miniShelfId: number
  data: StoresAndMinishelfNegotiationDate[]
}

export interface StoresAndMinishelfNegotiationParams {
  storeId: number | undefined
  miniShelfId: number | undefined
}
