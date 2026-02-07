import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { useGetMe } from '@/app/planograms/identity/model/hooks/use-get-me'
import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { UserProfileService } from '../../infra/user-profile-service'

export function useUserProfileActions() {
  const { data: me } = useGetMe()

  const isWebjasperUser = me.value?.isWebjasperUser

  const userProfileActions = {
    tenant: {
      getById: (userId: ComputedRef<{ userId: number }>) => {
        return useQuery({
          queryKey: ['list-user-profile-tenant', userId],
          queryFn: () => UserProfileService.getUserProfile(toValue(userId)),
          enabled: () => {
            return toValue(!isWebjasperUser)
          }
        })
      },
      update: () => {
        const { success, error } = useWebjasperToast()
        const queryClient = useQueryClient()

        return useMutation({
          mutationKey: ['update-user-profile'],
          mutationFn: UserProfileService.updateUserProfile,
          onSuccess: () => {
            success('Suas edições do perfil foram salvas.', 'Edições salvas com sucesso!')
            queryClient.invalidateQueries({ queryKey: ['list-user-profile-tenant'] })
          },
          onError: (err) => {
            error('Erro ao atualizar usuário', err.message)
          }
        })
      }
    },
    webjasper: {
      getById: (userId: ComputedRef<{ userId: number; companyId: number }>) => {
        return useQuery({
          queryKey: ['list-user-profile-webjasper', userId],
          queryFn: () => UserProfileService.webjasper.list(toValue(userId)),
          enabled: () => {
            return toValue(isWebjasperUser)
          }
        })
      }
    }
  }

  return { userProfileActions }
}
