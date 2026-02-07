import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { TradeControlService } from '../../infra/trade-control-service'
import type { NegotiationsQueryParams, NegotiationUpdate } from '../models/negotiation'

export const TradeControlHooks = {
  tenant: {
    useGetNegotiations: (
      params: ComputedRef<NegotiationsQueryParams>,
      enabled?: ComputedRef<boolean>
    ) => {
      return useQuery({
        queryKey: ['trade-control', params],
        queryFn: () => TradeControlService.list(toValue(params)),
        enabled: () => {
          return enabled?.value
        }
      })
    },
    useUpdateNegotiation: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()
      return useMutation({
        mutationFn: (negotiationData: NegotiationUpdate) =>
          TradeControlService.update(negotiationData),
        onSuccess: (_, { id, status }) => {
          queryClient.invalidateQueries({ queryKey: ['control'] })
          success(`Execução ${status}!`, `A execução ${id} foi ${status} com sucesso.`)
        },
        onError: (err) => {
          error('Erro ao atualizar execução', err.message)
        }
      })
    }
  }
}
