import { useQuery } from '@tanstack/vue-query'

import { StoreService } from '@/core/infra/service/store-service'

export function useGetStores() {
  return useQuery({
    queryKey: ['stores'],
    queryFn: StoreService.list
  })
}
