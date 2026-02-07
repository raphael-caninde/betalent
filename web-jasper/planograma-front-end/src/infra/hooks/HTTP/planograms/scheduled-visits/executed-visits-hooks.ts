import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import type { ExecutedVisitsParams } from '@/infra/models/planogram/scheduled-visits/executed-visits-models'
import { ExecutedVisitsService } from '@/infra/services/planogram/scheduled-visits/executed-visits-services'

export function ExecutedVisitsHooksFactory() {
  const { isWebjasper } = useVerifyUserGroup()

  const ExecutedVisits = ExecutedVisitsService(toValue(isWebjasper))

  const usePermissions = {
    useGetAllGroupPermissions: (params: ComputedRef<ExecutedVisitsParams>) => {
      return useQuery({
        queryKey: ['executed-visits', params],
        queryFn: () => ExecutedVisits.getAllExecutedVisits(toValue(params))
      })
    }
  }
  return usePermissions
}
