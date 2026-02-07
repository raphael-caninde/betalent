import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, type Ref, toValue } from 'vue'

import { ControlService } from '../../infra/control-service'
import type { ControlQueryParams } from '../models/control'

export const ControlHooks = {
  tenant: {
    useGetControl: (params: ComputedRef<ControlQueryParams>, enabled?: Ref<boolean>) => {
      return useQuery({
        queryKey: ['control', params],
        queryFn: () => ControlService.list(toValue(params)),
        enabled: () => {
          return enabled?.value ?? true
        }
      })
    }
  }
}
