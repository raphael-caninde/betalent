import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { useWebjasperToast } from '@/core/infra/helpers/toast'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import type { GetUsersParams } from '../../../models/planogram/users-models'
import { UsersService } from '../../../services/planogram/users-service'

export function UsersHooksFactory() {
  const { isWebjasper, isTenant } = useVerifyUserGroup()

  const { success: successToast } = useWebjasperToast()
  const queryClient = useQueryClient()

  const Users = UsersService(toValue(isWebjasper))

  const useUsers = {
    useGet: (params: ComputedRef<GetUsersParams>) => {
      return useQuery({
        queryKey: ['users', params],
        queryFn: () => Users.GET(toValue(params))
      })
    },
    useActive: () => {
      return useMutation({
        mutationFn: Users.ACTIVE,
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['users'] })
          successToast(`O usuário foi ativado com sucesso.`, 'Usuário ativado!')
        }
      })
    },
    useDeactive: () => {
      return useMutation({
        mutationFn: Users.DEACTIVE,
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['users'] })
          successToast(`O usuário foi desativado com sucesso.`, 'Usuário desativado!')
        }
      })
    },
    useDelete: () => {
      return useMutation({
        mutationFn: Users.DELETE,
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['users'] })
          successToast(`O usuário foi excluido com sucesso.`, 'Usuário excluido!')
        }
      })
    },
    useUpdate: () => {
      return useMutation({
        mutationFn: Users.UPDATE,
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['users'] })
          successToast(`O usuário foi atualizado com sucesso.`, 'Usuário atualizado!')
        }
      })
    },
    useUpdatePassword: () => {
      return useMutation({
        mutationFn: Users.UPDATE_PASSWORD,
        onSuccess: () => {
          successToast(`A senha foi atualizado com sucesso.`, 'Senha atualizado!')
        }
      })
    },
    useCreate: () => {
      return useMutation({
        mutationFn: Users.CREATE,
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['users'] })
          successToast(`O usuário foi criado com sucesso.`, 'Usuário criado!')
        }
      })
    },
    useQuantity: (params: ComputedRef<number>) => {
      return useQuery({
        queryKey: ['users-quantity', params],
        queryFn: () => Users.QUANTITY(),
        enabled: () => {
          return isTenant.value
        }
      })
    }
  }
  return useUsers
}
