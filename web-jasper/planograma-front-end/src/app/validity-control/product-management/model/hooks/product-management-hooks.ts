import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { ProductManagementService } from '../../infra/product-management-service'
import type { ProductManagementQueryParams } from '../models/product'

export const ProductManagementHooks = {
  tenant: {
    useGetValidity: (
      params: ComputedRef<ProductManagementQueryParams>,
      enabled?: ComputedRef<boolean>
    ) => {
      return useQuery({
        queryKey: ['product-management-validity', params],
        queryFn: () => ProductManagementService.list(toValue(params)),
        enabled: () => {
          return !!enabled?.value
        }
      })
    }
  }
}
