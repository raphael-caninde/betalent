import { useMutation } from '@tanstack/react-query'
import type { UpdateFunnelPayload } from '@/entities/funnel/api/funnel-repository'
import { funnelRepository } from '@/entities/funnel/api/funnel-repository'
import { queryClient } from '@/shared/api/query-client'
import { getFunnelQueryParams } from '@/shared/lib/query-params'

export function useUpdateFunnelMutation() {
  const params = getFunnelQueryParams()
  return useMutation({
    mutationFn: (payload: UpdateFunnelPayload) => funnelRepository.update({ ...params, payload }),
    onSuccess() {
      void queryClient.refetchQueries({
        queryKey: ['funnels', 'funnel', params],
      })
      void queryClient.invalidateQueries({ queryKey: ['funnel'] })
    },
  })
}
