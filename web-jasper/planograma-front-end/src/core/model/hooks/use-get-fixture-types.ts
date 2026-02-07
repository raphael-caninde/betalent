import { useQuery } from '@tanstack/vue-query'

import { PlanogramsService } from '@/core/infra/service/planograms-service'
export function useGetFixtureTypes() {
  return useQuery({
    queryKey: ['fixture-types'],
    queryFn: PlanogramsService.listFixturesTypes
  })
}
