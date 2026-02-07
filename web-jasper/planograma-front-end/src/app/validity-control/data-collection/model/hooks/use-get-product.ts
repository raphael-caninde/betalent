import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { dataCollectionService } from '../../infra/data-collection-service'

export function useGetProdut(params: ComputedRef<string>) {
  return useQuery({
    queryKey: ['list-product-save-collection'],
    queryFn: () => dataCollectionService.products(toValue(params))
  })
}
