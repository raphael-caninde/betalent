import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import type {
  ActiveReceveingEmail,
  DeleteReceveingEmail,
  DisableReceveingEmail,
  GetReceveingEmailParams
} from '../models/receveing-email-models'
import { ReceveingEmailService } from '../services/receveing-email-service'

export function ReceveingEmailHooksFactory() {
  const isWebjasper = localStorage.getItem('isWebjasper') === 'true'

  const { success: successToast, error: errorToast } = useWebjasperToast()
  const queryClient = useQueryClient()

  const useReceveingEmail = {
    useGet: (params: ComputedRef<GetReceveingEmailParams>) => {
      return useQuery({
        queryKey: ['stockout-email', params],
        queryFn: () =>
          isWebjasper
            ? ReceveingEmailService.webjasper.list(toValue(params))
            : ReceveingEmailService.tenant.list(toValue(params))
      })
    },
    useCreate: () => {
      return useMutation({
        mutationFn: isWebjasper
          ? ReceveingEmailService.webjasper.create
          : ReceveingEmailService.tenant.create,
        onSuccess: () => {
          successToast(`E-mail adicionado com sucesso!`, 'E-mail adicionado!')
          queryClient.invalidateQueries({ queryKey: ['stockout-email'] })
        }
      })
    },
    useActive: () => {
      return useMutation({
        mutationFn: isWebjasper
          ? ({ companyId, stockoutEmailId }: ActiveReceveingEmail) =>
              ReceveingEmailService.webjasper.active(stockoutEmailId, companyId)
          : ({ stockoutEmailId }: ActiveReceveingEmail) =>
              ReceveingEmailService.tenant.active(stockoutEmailId),
        onSuccess: (_, value) => {
          successToast(`E-mail ${value.email} foi ativado!`, 'E-mail Ativado!')
          queryClient.invalidateQueries({ queryKey: ['stockout-email'] })
        },
        onError: () =>
          errorToast(
            `Não foi possível concluir a operação no momento, tente novamente mais tarde...`,
            'Erro ao realizar operação!'
          )
      })
    },
    useDisable: () => {
      return useMutation({
        mutationFn: isWebjasper
          ? ({ stockoutEmailId, companyId }: DisableReceveingEmail) =>
              ReceveingEmailService.webjasper.disable(stockoutEmailId, companyId)
          : ({ stockoutEmailId }: DisableReceveingEmail) =>
              ReceveingEmailService.tenant.disable(stockoutEmailId),
        onSuccess: (_, value) => {
          successToast(`O e-mail ${value.email} foi desativado!`, 'Usuário desativado!')
          queryClient.invalidateQueries({ queryKey: ['stockout-email'] })
        },
        onError: () =>
          errorToast(
            `Não foi possível concluir a operação no momento, tente novamente mais tarde...`,
            'Erro ao realizar operação!'
          )
      })
    },
    useDelete: () => {
      return useMutation({
        mutationFn: isWebjasper
          ? ({ stockoutEmailId, companyId }: DeleteReceveingEmail) =>
              ReceveingEmailService.webjasper.delete(stockoutEmailId, companyId)
          : ({ stockoutEmailId }: DeleteReceveingEmail) =>
              ReceveingEmailService.tenant.delete(stockoutEmailId),
        onSuccess: (_, value) => {
          successToast(`O E-mail ${value.email} foi excluído!`, 'E-mail excluído!')
          queryClient.invalidateQueries({ queryKey: ['stockout-email'] })
          queryClient.invalidateQueries({ queryKey: ['stockout-email-admin'] })
        },
        onError: () =>
          errorToast(
            `Não foi possível concluir a operação no momento, tente novamente mais tarde...`,
            'Erro ao realizar operação!'
          )
      })
    }
  }

  return useReceveingEmail
}
