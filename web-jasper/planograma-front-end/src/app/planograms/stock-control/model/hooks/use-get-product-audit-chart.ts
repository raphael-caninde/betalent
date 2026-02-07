import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { AuditingService } from '../../infra/auditing-service'
import type { ProductAuditChartQueryParams } from '../models/auditing'

export function useGetProductAuditChart(params: ComputedRef<ProductAuditChartQueryParams>) {
  return useQuery({
    queryKey: ['product-audit-chart', params],
    queryFn: () => AuditingService.getChart(toValue(params))
  })
}
