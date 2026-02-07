import type { CreateFunnelStructureBody } from '@clickmax/funnels-sdk'
import { useMutation } from '@tanstack/react-query'
import { funnelBuilderRepository } from '../../../shared/api/funnel-builder-repository.js'
import { queryClient } from '../../../shared/api/query-client.js'

export function useCreateFunnelStructureMutation() {
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: CreateFunnelStructureBody }) =>
      funnelBuilderRepository.createFunnelStructure(id, payload),
    async onSuccess(_, { id }, __) {
      await queryClient.refetchQueries({ queryKey: ['get-funnel-builder', id] })
    },
  })
}
