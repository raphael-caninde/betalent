import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { type ComputedRef, type Ref, toValue } from 'vue'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { RetailMediaService } from '../../infra/retail-media-service'
import type {
  RetailMediaCreate,
  RetailMediaCreateItems,
  RetailMediaQueryParams,
  RetailMediaUpdate,
  SendRetailMediaEmail
} from '../models/retail-media'
export const RetailMediaHooks = {
  tenant: {
    useGetRetailMedia: (params: ComputedRef<RetailMediaQueryParams>, enabled?: Ref<boolean>) => {
      return useQuery({
        queryKey: ['retailMedia', params],
        queryFn: () => RetailMediaService.getAll(toValue(params)),
        enabled: () => {
          return enabled?.value
        }
      })
    },
    useCreateRetailMedia: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()
      return useMutation({
        mutationFn: (retailMedia: RetailMediaCreate) => RetailMediaService.create(retailMedia),
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['retailMedia'] })
          success('Retail Media criada!', 'A Retail Media foi criada com sucesso.')
        },
        onError: (err) => {
          error('Erro ao criar Retail Media', err.message)
        }
      })
    },
    useUpdateRetailMedia: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()
      return useMutation({
        mutationFn: ({
          retailMediaId,
          retailMedia
        }: {
          retailMediaId: number
          retailMedia: RetailMediaUpdate
        }) => RetailMediaService.update(retailMediaId, retailMedia),
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['retailMediaItems'] })
          queryClient.invalidateQueries({ queryKey: ['retailMedia'] })
          success('Retail Media atualizada!', 'A Retail Media foi atualizada com sucesso.')
        },
        onError: (err) => {
          error('Erro ao atualizar Retail Media', err.message)
        }
      })
    },
    // useUpdateRetailMedia: () => {
    //   const { success, error } = useWebjasperToast()
    //   const queryClient = useQueryClient()
    //   return useMutation({
    //     mutationFn: ({
    //       retailMediaId,
    //       itemId,
    //       retailMediaItem
    //     }: {
    //       retailMediaId: number
    //       itemId: number
    //       retailMediaItem: {
    //         classification_id: number
    //         stores: string[]
    //         number_of_items: number
    //         value: number | null
    //       }
    //     }) => RetailMediaService.update(retailMediaId, itemId, retailMediaItem),
    //     onSuccess: () => {
    //       queryClient.invalidateQueries({ queryKey: ['retailMediaItems'] })
    //       success('Item atualizado!', 'O item foi atualizado com sucesso.')
    //     },
    //     onError: (err) => {
    //       error('Erro ao atualizar item', err.message)
    //     }
    //   })
    // },
    useDeleteRetailMedia: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()
      return useMutation({
        mutationFn: (retailMediaId: number) => RetailMediaService.delete(retailMediaId),
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['retailMedia'] })
          success('Retail Media excluída!', `A Retail Media foi excluída.`)
        },
        onError: (err) => {
          error('Erro ao excluir Retail Media', err.message)
        }
      })
    },
    useCreateRetailMediaItems: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()
      return useMutation({
        mutationFn: ({
          retailMediaId,
          retailMediaItems
        }: {
          retailMediaId: number
          retailMediaItems: RetailMediaCreateItems
        }) => RetailMediaService.createItems(retailMediaId, retailMediaItems),
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['retailMediaItems'] })
          success('Item Retail Media criado!', 'O item Retail Media foi criado com sucesso.')
        },
        onError: (err) => {
          error('Erro ao criar item Retail Media', err.message)
        }
      })
    },
    useGetRetailMediaItems: (
      retailMediaId: ComputedRef<number>,
      params?: ComputedRef<RetailMediaQueryParams>,
      enabled?: Ref<boolean>
    ) => {
      return useQuery({
        queryKey: ['retailMediaItems', params],
        queryFn: () =>
          RetailMediaService.getRetailMediaItems(toValue(retailMediaId), toValue(params)),
        enabled: () => {
          return enabled?.value
        }
      })
    },
    useDeleteRetailMediaItems: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()
      return useMutation({
        mutationFn: ({ retailMediaId, ids }: { retailMediaId: number; ids: number[] }) =>
          RetailMediaService.deleteRetailMediaItems(retailMediaId, ids),
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['retailMediaItems'] })
          success('Item Retail Media excluído!', `O Item Retail Media foi excluído.`)
        },
        onError: (err) => {
          error('Erro ao excluir Item Retail Media', err.message)
        }
      })
    },
    useSendRetailMediaEmail: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()
      return useMutation({
        mutationFn: async ({ message, publicPageUrl, email }: SendRetailMediaEmail) => {
          return await RetailMediaService.sendRetailMediaEmail({ message, publicPageUrl, email })
        },
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['retailMedia'] })
          success('Email enviado!', 'O email foi enviado com sucesso.')
        },
        onError: (err) => {
          error('Erro ao enviar email', err.message)
        }
      })
    }
  }
}
