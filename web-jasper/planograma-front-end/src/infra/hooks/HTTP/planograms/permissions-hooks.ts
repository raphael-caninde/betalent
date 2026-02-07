import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import type { ComputedRef } from 'vue'
import { toValue } from 'vue'

import { useWebjasperToast } from '@/core/infra/helpers/toast'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { PermissionsService } from '@/infra/services/planogram/permissions-service'

import type { PermissionsParams } from '../../../models/planogram/permissions-models'

export function PermissionsHooksFactory() {
  const { isWebjasper } = useVerifyUserGroup()

  const { success: successToast } = useWebjasperToast()
  const queryClient = useQueryClient()

  const Permissions = PermissionsService(toValue(isWebjasper))

  const usePermissions = {
    useGetAllGroupPermissions: (params: ComputedRef<PermissionsParams>) => {
      return useQuery({
        queryKey: ['permissions', params],
        queryFn: () => Permissions.getAllGroupPermissions(toValue(params))
      })
    },
    useGetAllPermissions: () => {
      return useQuery({
        queryKey: ['all-permissions'],
        queryFn: () => Permissions.getAllPermissions()
      })
    },
    useUpdateGroupPermissions: () => {
      return useMutation({
        mutationFn: Permissions.updateGroupPermissions,
        onSuccess: () => {
          successToast(`As permissões foram atualizadas com sucesso!.`, 'Permissões atualizadas!')
          queryClient.invalidateQueries({ queryKey: ['permissions'] })
        }
      })
    }
  }
  return usePermissions
}
