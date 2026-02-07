import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { useWebjasperToast } from '@/core/infra/helpers/toast'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import type {
  AccessProfileParams,
  GetOneAccessProfile
} from '../../../models/planogram/access-profile'
import { AccessProfilesService } from '../../../services/planogram/access-profiles-service'

export function AccessProfilesHooksFactory() {
  const { isWebjasper } = useVerifyUserGroup()

  const { success: successToast, error: errorToast } = useWebjasperToast()
  const queryClient = useQueryClient()

  const useAccessProfiles = {
    useGet: (params: ComputedRef<AccessProfileParams>) => {
      return useQuery({
        queryKey: ['access-profiles', params],
        queryFn: () =>
          isWebjasper.value
            ? AccessProfilesService.webjasper.list(toValue(params))
            : AccessProfilesService.tenant.list()
      })
    },
    useGetOneAccessProfile: (params: ComputedRef<GetOneAccessProfile>) => {
      return useQuery({
        queryKey: ['access-profiles', params],
        queryFn: () =>
          isWebjasper.value
            ? AccessProfilesService.webjasper.get_one_access_profile(toValue(params))
            : AccessProfilesService.tenant.get_one_access_profile(toValue(params))
      })
    },
    useActive: () => {
      return useMutation({
        mutationFn: isWebjasper.value
          ? AccessProfilesService.webjasper.active
          : AccessProfilesService.tenant.active,
        onSuccess: () => {
          successToast(`O perfil foi ativado com sucesso.`, 'Perfil ativado!')
          queryClient.invalidateQueries({ queryKey: ['access-profiles'] })
        }
      })
    },
    useInactive: () => {
      return useMutation({
        mutationFn: isWebjasper.value
          ? AccessProfilesService.webjasper.inactive
          : AccessProfilesService.tenant.inactive,
        onSuccess: () => {
          successToast(`O perfil foi desativado com sucesso.`, 'Perfil desativado!')
          queryClient.invalidateQueries({ queryKey: ['access-profiles'] })
        }
      })
    },
    useCreate: () => {
      return useMutation({
        mutationFn: isWebjasper.value
          ? AccessProfilesService.webjasper.create
          : AccessProfilesService.tenant.create,
        onSuccess: () => {
          successToast(`O perfil foi criado com sucesso.`, 'Perfil criado!')
          queryClient.invalidateQueries({ queryKey: ['access-profiles'] })
        }
      })
    },
    useDelete: () => {
      return useMutation({
        mutationFn: isWebjasper.value
          ? AccessProfilesService.webjasper.delete
          : AccessProfilesService.tenant.delete,
        onSuccess: () => {
          successToast(`O perfil foi excluido com sucesso.`, 'Perfil de acesso excluido!')
          queryClient.invalidateQueries({ queryKey: ['access-profiles'] })
        },
        onError: () => {
          errorToast(
            'Não foi possível excluir o perfil de acesso.',
            'Erro ao excluir perfil de acesso!'
          )
        }
      })
    }
  }
  return useAccessProfiles
}
