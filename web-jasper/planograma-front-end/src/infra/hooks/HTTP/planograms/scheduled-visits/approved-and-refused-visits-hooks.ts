import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import type { ComputedRef } from 'vue'
import { toValue } from 'vue'

import { useWebjasperToast } from '@/core/infra/helpers/toast'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import type { ApprovedAndRefusedVisitsParams } from '@/infra/models/planogram/scheduled-visits/approved-and-refused-visits-models'
import { ApprovedAndRefusedVisitsService } from '@/infra/services/planogram/scheduled-visits/approved-and-refused-visits-service'

export function ApprovedAndRefusedVisitsHooksFactory() {
  const { isWebjasper } = useVerifyUserGroup()

  const { success: successToast } = useWebjasperToast()
  const queryClient = useQueryClient()

  const ApprovedAndRefusedVisits = ApprovedAndRefusedVisitsService(toValue(isWebjasper))

  return {
    useGetAllApprovedAndRefusedVisits: (params: ComputedRef<ApprovedAndRefusedVisitsParams>) => {
      return useQuery({
        queryKey: ['approved-and-refused-visits', params],
        queryFn: () => ApprovedAndRefusedVisits.getAllApprovedAndRefusedVisits(toValue(params))
      })
    },
    useAcceptOrRejectBudget: () => {
      return useMutation({
        mutationFn: ApprovedAndRefusedVisits.acceptOrRejectBudget,
        onSuccess: (_, { agreedToTerms }) => {
          if (agreedToTerms) {
            successToast(`Você aprovou o orçamento.`, 'Orçamento Aprovado!')
          } else {
            successToast(`Você recusou o orçamento.`, 'Orçamento Recusado!')
          }
          queryClient.invalidateQueries({ queryKey: ['approved-and-refused-visits'] })
        },
        onError: () => {
          queryClient.invalidateQueries({ queryKey: ['approved-and-refused-visits'] })
        }
      })
    },
    useGenerateLink: () => {
      return useMutation({
        mutationFn: ApprovedAndRefusedVisits.generateLink,
        onError: () => {
          successToast(`O Link para esta Visita Programada foi gerado com sucesso!`, 'Link Gerado')
          queryClient.invalidateQueries({ queryKey: ['approved-and-refused-visits'] })
        }
      })
    }
  }
}
