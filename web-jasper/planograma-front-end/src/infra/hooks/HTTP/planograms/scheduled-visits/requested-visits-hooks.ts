import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import type { ComputedRef } from 'vue'
import { toValue } from 'vue'

import { DateHelpers, TimeHelpers } from '@/core/infra/helpers/date-helpers'
import { useWebjasperToast } from '@/core/infra/helpers/toast'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import type { RequestedVisitsParams } from '@/infra/models/planogram/scheduled-visits/requested-visits-models'
import { RequestedVisitsService } from '@/infra/services/planogram/scheduled-visits/requested-visits-service'

export function RequestedVisitsHooksFactory() {
  const { isWebjasper } = useVerifyUserGroup()

  const { success: successToast } = useWebjasperToast()
  const queryClient = useQueryClient()

  const RequestedVisits = RequestedVisitsService(toValue(isWebjasper))

  return {
    useGetAllRequestedVisits: (params: ComputedRef<RequestedVisitsParams>) => {
      return useQuery({
        queryKey: ['requested-visits', params],
        queryFn: () => RequestedVisits.getAllRequestedVisits(toValue(params))
      })
    },
    useScheduleVisit: () => {
      return useMutation({
        mutationFn: RequestedVisits.scheduleVisit,
        onSuccess: (_, { scheduledDatetime }) => {
          const date = DateHelpers.isoToLocaleDateString(scheduledDatetime!.toString())
          const time = TimeHelpers.isoToLocaleTimeString(scheduledDatetime!.toString())
          successToast(
            `Sua solicitação de Visita Programada para o dia ${date}, ás ${time}hrs, foi enviada com sucesso.`,
            'Visita Programada Solicitada'
          )
          queryClient.invalidateQueries({ queryKey: ['requested-visits'] })
        }
      })
    },
    useSendAgencyEmail: () => {
      return useMutation({
        mutationFn: RequestedVisits.sendAgencyEmail,
        onSuccess: () => {
          setTimeout(() => {
            queryClient.invalidateQueries({ queryKey: ['requested-visits'] })
          }, 5000)

          successToast(`Email enviado com sucesso!`, 'Email enviado!')
        }
      })
    },
    useSendBudgetEmail: () => {
      return useMutation({
        mutationFn: RequestedVisits.sendBudgetEmail,
        onSuccess: () => {
          successToast(`Orçamento enviado com sucesso!`, 'Orçamento enviado!')
          queryClient.invalidateQueries({ queryKey: ['requested-visits'] })
        }
      })
    }
  }
}
