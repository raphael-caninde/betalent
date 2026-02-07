import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { ReportService } from '../../infra/execution-report-service'
import type { EmailPayload, ReportQueryParams } from '../models/report'

export const ReportHooks = {
  tenant: {
    useGetReport: (params: ComputedRef<ReportQueryParams>, enabled?: ComputedRef<boolean>) => {
      return useQuery({
        queryKey: ['report', params],
        queryFn: () => ReportService.list(toValue(params)),
        enabled: () => {
          return enabled?.value
        }
      })
    },
    useSendEmail: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()
      return useMutation({
        mutationFn: (emailData: EmailPayload) => ReportService.sendEmail(emailData),
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['report'] })
          success(`Email enviado!`, `O email foi enviado com sucesso.`)
        },
        onError: (err) => {
          error('Erro ao enviar email', err.message)
        }
      })
    },
    useGetReportPublic: (params: ComputedRef<string>) => {
      return useQuery({
        queryKey: ['report-public', params],
        queryFn: () => ReportService.getReportPublic(toValue(params))
      })
    }
  }
}
