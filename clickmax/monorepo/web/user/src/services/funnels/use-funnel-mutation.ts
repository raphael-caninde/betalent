import { useMutation } from '@tanstack/react-query'
import { funnelsRepository } from '@/repository/funnels-repository'
import { baseQueryOptions, queryClient } from '@/shared/api/query-client'

export function useImportFunnelMutation() {
  return useMutation({
    mutationKey: ['import-funnel'],
    mutationFn: funnelsRepository.import,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-funnel'] })
    },
  })
}

export function useShareFunnelMutation() {
  return useMutation({
    mutationKey: ['share-funnel'],
    mutationFn: funnelsRepository.share,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-list-funnel'] })
      void queryClient.invalidateQueries({ queryKey: ['show-funnel'] })
    },
  })
}

export function useSendEmailsFunnelMutation() {
  return useMutation({
    mutationKey: ['send-emails-funnel'],
    mutationFn: funnelsRepository.sendEmails,
    ...baseQueryOptions,
  })
}

export function useBatchUpdateDomainsOnFunnelsMutation() {
  return useMutation({
    mutationKey: ['batch-update-domains-on-funnels'],
    mutationFn: ({ domainId, projectId }: { domainId: string; projectId: string }) =>
      funnelsRepository.batchUpdateDomainsOnFunnels({ domainId, projectId }),
    ...baseQueryOptions,
  })
}

export const useDuplicateFunnelMutation = () => {
  return useMutation({
    mutationFn: funnelsRepository.duplicate,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-list-funnels'] })
      void queryClient.invalidateQueries({
        queryKey: ['show-analytics-funnels'],
      })
    },
  })
}

export const useDeleteFunnelMutation = () => {
  return useMutation({
    mutationFn: funnelsRepository.delete,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['get-list-funnels'],
      })
      void queryClient.invalidateQueries({
        queryKey: ['show-analytics-funnels'],
      })
      void queryClient.invalidateQueries({
        queryKey: ['get-list-pages'],
      })
      void queryClient.invalidateQueries({
        queryKey: ['get-page-filters'],
      })
    },
  })
}

export const useCreateFunnelWithTemplateMutation = () => {
  return useMutation({
    mutationFn: funnelsRepository.createWithTemplate,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['get-list-funnels'],
      })
      void queryClient.invalidateQueries({
        queryKey: ['show-analytics-funnels'],
      })
    },
  })
}

export const useCreateFunnelMutation = () => {
  return useMutation({
    mutationFn: funnelsRepository.create,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['get-list-funnels'],
      })
      void queryClient.invalidateQueries({
        queryKey: ['show-analytics-funnels'],
      })
    },
  })
}

export const useEditFunnelMutation = () => {
  return useMutation({
    mutationFn: funnelsRepository.edit,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['get-list-funnels'],
      })
      void queryClient.invalidateQueries({
        queryKey: ['show-analytics-funnels'],
      })
    },
  })
}
