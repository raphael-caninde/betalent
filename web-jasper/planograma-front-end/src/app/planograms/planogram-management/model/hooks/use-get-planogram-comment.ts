import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, type Ref, toValue } from 'vue'

import { PlanogramCommentService } from '../../infra/planogram-comment-service'
import type { PlanogramCommentQueryParams } from '../models/planogram-comment'

export function useGetPlanogramComment(
  params: ComputedRef<PlanogramCommentQueryParams>,
  enabled?: Ref<boolean>
) {
  return useQuery({
    queryKey: ['planogram-comment', params],
    queryFn: () => PlanogramCommentService.list(toValue(params)),
    enabled: () => {
      return enabled?.value ?? true
    }
  })
}
