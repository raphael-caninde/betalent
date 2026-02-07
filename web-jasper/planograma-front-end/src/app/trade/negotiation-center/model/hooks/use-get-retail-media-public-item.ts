import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { RetailMediaService } from '../../infra/retail-media-service'

export function useGetRetailMediaPublicItem(params: ComputedRef<string>) {
  return useQuery({
    queryKey: ['retail-media-public-item', params],
    queryFn: () => RetailMediaService.getRetailMediaPublicItem(toValue(params))
  })
}
