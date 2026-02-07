import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import type { ComputedRef } from 'vue'
import { toValue } from 'vue'

import { useWebjasperToast } from '@/core/infra/helpers/toast'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { CheckInAndCheckOutService } from '@/infra/services/planogram/scheduled-visits/check-in-and-check-out-service'

export function CheckInAndCheckOutHooksFactory() {
  const { isTenant } = useVerifyUserGroup()

  const { success: successToast } = useWebjasperToast()
  const queryClient = useQueryClient()

  const CheckInAndCheckOut = CheckInAndCheckOutService()

  return {
    useGetScheduledVisit: (params: ComputedRef<string>) => {
      return useQuery({
        queryKey: ['scheduled-visit', params],
        queryFn: () => CheckInAndCheckOut.getScheduledVisit(toValue(params)),
        enabled: () => {
          return isTenant.value
        }
      })
    },
    useCheckIn: () => {
      return useMutation({
        mutationFn: CheckInAndCheckOut.checkIn,
        onSuccess: () => {
          successToast(
            `A imagem foi enviada e você já pode iniciar o planograma.`,
            'Check-in realizado com sucesso!'
          )
          queryClient.invalidateQueries({ queryKey: ['scheduled-visit'] })
        }
      })
    },
    useCheckOut: () => {
      return useMutation({
        mutationFn: CheckInAndCheckOut.checkOut,
        onSuccess: () => {
          successToast(
            `A imagem foi enviada e as informações serão entregues para a empresa.`,
            'Check-out realizado com sucesso!'
          )
          queryClient.invalidateQueries({ queryKey: ['scheduled-visit'] })
        }
      })
    }
  }
}
