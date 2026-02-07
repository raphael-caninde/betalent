import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { type ComputedRef, type Ref, toValue } from 'vue'

import type { GenericTableParams } from '@/core/components/news/types'
import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { useWebjasperToast } from '@/core/infra/helpers/toast'
import { HttpClient } from '@/core/infra/http-client'
import { metaFromJson } from '@/core/model/models/meta'

export const TradeService = {
  list: async () => {
    try {
      const { data } = await HttpClient.get('/trade')
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  create: async ({
    classificationId,
    userId,
    storeFloor,
    width,
    height,
    eixo_x,
    eixo_y,
    storeId,
    floorPlanId,
    ...body
  }: CreateTrade) => {
    try {
      const { data } = await HttpClient.post<{ data: TradeResponse }>('/trade', {
        user_id: userId,
        classification_id: classificationId,
        store_floor: storeFloor,
        floor_plan_id: floorPlanId,
        ...body,
        store_id: storeId,
        eixo_x: eixo_x ?? 100,
        eixo_y: eixo_y ?? 100,
        rotation: 0,
        width: width ?? 100,
        height: height ?? 100
      })
      return data.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  get: async (storeId: number) => {
    try {
      const { data } = await HttpClient.get<{ data: TradeResponse[] }>(`/trade/${storeId}`)
      return data.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  delete: async (tradeId: number) => {
    try {
      const { data } = await HttpClient.delete(`/trade/${tradeId}`)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  update: async ({ body, tradeId }: { tradeId: number; body: UpdateTrade }) => {
    try {
      const { data } = await HttpClient.patch(`/trade/${tradeId}`, body)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}

export const FloorPlanServices = {
  list: async () => {
    try {
      const { data } = await HttpClient.get('/trade/floor-plan')
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  listByStore: async (params: GenericTableParams) => {
    const {
      paginate,
      search,
      orderBy: order_by,
      orderDirection: order_direction,
      page,
      perPage: per_page
    } = params
    try {
      const { data } = await HttpClient.get<{ data: FloorPlanByStore[]; meta: Record<any, any> }>(
        '/trade/floor-plan/all',
        { params: { paginate, search, order_by, order_direction, page, per_page } }
      )
      return { data: data.data, meta: metaFromJson(data.meta) }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  create: async (body: CreateFloorPlan) => {
    const { image, floor, storeId, name } = body
    const formData = new FormData()
    if (image) {
      formData.append('image', image)
    }
    formData.append('name', name)
    formData.append('floor', `${floor}`)
    formData.append('store_id', `${storeId}`)

    const createPlanBody = {
      name,
      floor,
      store_id: storeId
    }
    try {
      const { data } = await HttpClient.post('/trade/floor-plan', image ? formData : createPlanBody)

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  update: async (body: UpdateFloorPlan) => {
    const { image, name, floorPlanId } = body
    const formData = new FormData()
    if (image) {
      formData.append('image', image)
    }
    if (name) {
      formData.append('name', name)
    }

    try {
      const { data } = await HttpClient.post(`/trade/floor-plan/${floorPlanId}`, formData)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  get: async (storeId: number) => {
    try {
      const { data } = await HttpClient.get<{ data: FloorPlanResponse[] }>(
        `/trade/floor-plan/store/${storeId}`
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  delete: async (floorPlanId: number) => {
    try {
      const { data } = await HttpClient.delete(`/trade/floor-plan/${floorPlanId}`)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}

export interface FloorPlanByStore {
  store_id: number
  store: string
  trade: {
    totalNegotiable: number
    totalNegotiations: number
    totalNegotiationsExecuted: number
  }
  floor: {
    id: number
    floor: number
    image_url: string
    image_url_full: string
    user_id: number
    is_active: number
    name: string | null
    created_at: string
    updated_at: string
  }[]
}

interface FloorPlanResponse {
  id: number
  floor: number
  image_url: string
  image_url_full: string
  is_active: number
  name: string
  created_at: string
  updated_at: string
}

interface CreateFloorPlan {
  storeId: number
  floor: number
  image: File
  name: string
}

interface UpdateFloorPlan {
  floorPlanId?: number
  image?: File
  name?: string
}

export interface UpdateTrade {
  eixo_x?: number
  eixo_y?: number
  width?: number
  height?: number
  text?: string
  classification_id?: number
  deleted_at?: null
  classification?: string
  category?: string
  rotation?: number
}

export interface TradeResponse {
  id: number
  key_id: string
  user_id: number
  classification_id: number
  eixo_x: string
  eixo_y: string
  rotation: number
  width: string
  height: string
  color: string
  text: string
  status: number
  classification: string
  category: string
  store: string
  updated_at: string
  created_at: string
  deleted_at: string | null
  floor: {
    id: number
    user_id: number
    store_id: number
    image_url: string
    is_active: number
    name: string
    created_at: string
    updated_at: string
    deleted_at: string | null
    deleted_at_normalized: string
  }
  shape: string
  border: string
}
export interface TradePoint {
  id?: number
  user_id?: number
  classification_id?: number
  eixo_x?: string
  eixo_y?: string
  width?: string
  height?: string
  color?: string
  text?: string
  key_id?: string
  font_size?: string
  status?: number | string
  classification?: string
  category?: string
  store?: string
  store_floor?: number
  shape?: string
  border?: string
  category_id?: number
  rotation?: number | null
}

export const TradeHooks = {
  useGetTrades: () => {
    return useQuery({
      queryKey: ['trade'],
      queryFn: TradeService.list
    })
  },
  useGetTrade: (params: ComputedRef<number>) => {
    return useQuery({
      queryKey: ['trade', params],
      queryFn: () => TradeService.get(toValue(params))
    })
  },
  useCreateTrade: () => {
    const { success, error } = useWebjasperToast()
    const queryClient = useQueryClient()

    return useMutation({
      mutationFn: TradeService.create,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['trade'] })
        success(`Ponto criado com sucesso.`)
      },
      onError: (err) => {
        error('Erro ao atualizar execução', err.message)
      }
    })
  },
  useDeleteTrade: () => {
    const { success } = useWebjasperToast()
    const queryClient = useQueryClient()
    return useMutation({
      mutationFn: TradeService.delete,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['trade'] })
        success(`Ponto deletado com sucesso.`)
      }
    })
  },
  useUpdateTrade: () => {
    const { success, error } = useWebjasperToast()
    const queryClient = useQueryClient()

    return useMutation({
      mutationFn: TradeService.update,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['trade'] })
        success(`Ponto atualizado com sucesso.`)
      },
      onError: () => {
        error('Erro ao atualizar ponto')
      }
    })
  }
}

export const FloorPlanHooks = {
  useGetFloorPlans: () => {
    return useQuery({
      queryKey: ['floor-plans'],
      queryFn: FloorPlanServices.list
    })
  },
  useGetFloorPlansByStore: (params: ComputedRef<GenericTableParams>, enabled?: Ref<boolean>) => {
    return useQuery({
      queryKey: ['floor-plans-by-store', params],
      queryFn: () => FloorPlanServices.listByStore(toValue(params)),
      enabled: () => {
        return enabled?.value ?? true
      }
    })
  },

  useGetFloorPlanByStore: (params: ComputedRef<number>) => {
    return useQuery({
      queryKey: ['get-floor-plan', params],
      queryFn: () => FloorPlanServices.get(toValue(params)),
      enabled: () => {
        return !!toValue(params)
      }
    })
  },
  useCreateFloorPlan: () => {
    const { success, error } = useWebjasperToast()
    const queryClient = useQueryClient()

    return useMutation({
      mutationFn: FloorPlanServices.create,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['floor-plans-by-store'] })
        queryClient.invalidateQueries({ queryKey: ['floor-plans'] })
        queryClient.invalidateQueries({ queryKey: ['get-floor-plan'] })
        queryClient.invalidateQueries({ queryKey: ['trade'] })

        success(`Planta criada com sucesso.`)
      },
      onError: () => {
        error('Erro ao criar planta')
      }
    })
  },
  useUpdateFloorPlan: () => {
    const { success, error } = useWebjasperToast()
    const queryClient = useQueryClient()

    return useMutation({
      mutationFn: FloorPlanServices.update,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['floor-plans'] })
        queryClient.invalidateQueries({ queryKey: ['get-floor-plan'] })
        success(`Planta atualizada com sucesso.`)
      },
      onError: () => {
        error('Erro ao atualizar a planta')
      }
    })
  },
  useDeleteFloorPlan: () => {
    const { success, error } = useWebjasperToast()
    const queryClient = useQueryClient()

    return useMutation({
      mutationFn: FloorPlanServices.delete,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['floor-plans-by-store'] })
        queryClient.invalidateQueries({ queryKey: ['floor-plans'] })
        queryClient.invalidateQueries({ queryKey: ['get-floor-plan'] })
        queryClient.invalidateQueries({ queryKey: ['trade'] })

        success(`Planta deletada com sucesso.`)
      },
      onError: () => {
        error('Erro ao deletar planta')
      }
    })
  }
}

export interface CreateTrade {
  userId: number
  classificationId: number
  text: string
  classification: string
  floorPlanId: number
  category: string
  store: string
  storeId: number
  storeFloor: string
  shape: string
  border: string
  width?: number
  height?: number
  eixo_x?: number
  eixo_y?: number
}
