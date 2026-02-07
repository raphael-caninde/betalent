import type { EditFlowBody, EnableFlowSharingBody } from '@clickmax/flows-sdk'
import { useMutation } from '@tanstack/react-query'
import { flowsRepository } from '@/repository/flows-repository'
import { baseQueryOptions, queryClient } from '@/shared/api/query-client'

export function useDeleteFlowMutation() {
  return useMutation({
    mutationKey: ['delete-flow'],
    mutationFn: flowsRepository.deleteFlow,
    ...baseQueryOptions,
  })
}

export function useActiveFlowMutation() {
  return useMutation({
    mutationKey: ['active-flow'],
    mutationFn: flowsRepository.activateFlow,
    ...baseQueryOptions,
  })
}

export function useCreateFlowMutation() {
  return useMutation({
    mutationKey: ['create-flow'],
    mutationFn: flowsRepository.createFlow,
    ...baseQueryOptions,
  })
}

export function useEditFlowMutation() {
  return useMutation({
    mutationKey: ['edit-flow'],
    mutationFn: ({ flowId, editFlowBody }: { flowId: string; editFlowBody: EditFlowBody }) =>
      flowsRepository.editFlow(flowId, editFlowBody),
    ...baseQueryOptions,
  })
}

export function useEnableFlowSharingMutation() {
  return useMutation({
    mutationKey: ['active-flow'],
    mutationFn: ({
      flowId,
      enableFlowSharingBody,
    }: {
      flowId: string
      enableFlowSharingBody: EnableFlowSharingBody
    }) => flowsRepository.enableFlowSharing(flowId, enableFlowSharingBody),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-list-flows'] })
    },
  })
}

export function useMakeFlowTemplateMutation() {
  return useMutation({
    mutationKey: ['create-flow'],
    mutationFn: flowsRepository.makeFlowTemplate,
    ...baseQueryOptions,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['get-list-flows'] })
    },
  })
}
