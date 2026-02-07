import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { type GetEmailSettingsParams, weekDays } from '../models/email-settings-models'
import { EmailSettingService } from '../services/email-setting-service'

export function EmailSettingHooksFactory() {
  const isWebjasper = localStorage.getItem('isWebjasper') === 'true'

  const { success: successToast } = useWebjasperToast()
  const queryClient = useQueryClient()

  const useEmailSetting = {
    useGet: (params: ComputedRef<GetEmailSettingsParams>) => {
      return useQuery({
        queryKey: ['email-settings-tenant', params],
        queryFn: () => EmailSettingService.tenant.list(toValue(params)),
        enabled: () => {
          return !isWebjasper
        }
      })
    },
    useCreate: () => {
      return useMutation({
        mutationFn: EmailSettingService.tenant.create,
        onSuccess: (_, { day_of_week, run_time }) => {
          successToast(
            `Os e-mails de validade serão enviados todas as ${weekDays[day_of_week]}s, às ${run_time}h`,
            'A Data e o Horário de E-mail foram configurados!'
          )
          queryClient.invalidateQueries({ queryKey: ['email-settings-tenant'] })
        }
      })
    },
    useActive: () => {
      return useMutation({
        mutationFn: EmailSettingService.tenant.active,
        onSuccess: () => {
          successToast(`A configuração foi ativada com sucesso.`, 'Configuração ativado!')
          queryClient.invalidateQueries({ queryKey: ['email-settings-tenant'] })
        }
      })
    },
    useDisable: () => {
      return useMutation({
        mutationFn: EmailSettingService.tenant.disable,
        onSuccess: () => {
          successToast(`A configuração foi desativada com sucesso.`, 'Configuração desativada!')
          queryClient.invalidateQueries({ queryKey: ['email-settings-tenant'] })
        }
      })
    },
    useDelete: () => {
      return useMutation({
        mutationFn: EmailSettingService.tenant.delete,
        onSuccess: () => {
          successToast(`A configuração foi excluida com sucesso.`, 'Configuração excluida!')
          queryClient.invalidateQueries({ queryKey: ['email-settings-tenant'] })
        }
      })
    }
  }

  return useEmailSetting
}
