import { useMutation, useQueryClient } from '@tanstack/react-query'
import { integrationsRepository } from '@/repository/integrations-repository'
import { baseQueryOptions } from '@/shared/api/query-client'

export function useIntegrationsEditMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['edit-integration'],
    mutationFn: integrationsRepository.edit,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['get-integrations-list-all'],
      })
    },
  })
}

export function useIntegrationsDeleteMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['delete-integration'],
    mutationFn: integrationsRepository.delete,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['get-integrations-list-all'],
      })
    },
  })
}

export function useIntegrationCreateMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['create-integration'],
    mutationFn: integrationsRepository.create,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['get-integrations-list-all'],
      })
    },
  })
}

export function useIntegrationTestMutation() {
  return useMutation({
    mutationKey: ['test-integration'],
    mutationFn: integrationsRepository.integrationTest,
    ...baseQueryOptions,
  })
}

export function useCompaniesInfoprodutorMutation() {
  return useMutation({
    mutationKey: ['company-info-integration'],
    mutationFn: integrationsRepository.companiesInfoprodutor,
    ...baseQueryOptions,
  })
}

export function useRetrieveAllListsToActiveCampaignMutation() {
  return useMutation({
    mutationKey: ['retrieve-all-lists-to-active-campaign-integration'],
    mutationFn: integrationsRepository.retriveAllListsToActiveCampaign,
    ...baseQueryOptions,
  })
}

export function useRetrieveFunnelsMutation() {
  return useMutation({
    mutationKey: ['retrieve-funnels-integration'],
    mutationFn: integrationsRepository.retrieveFunnels,
    ...baseQueryOptions,
  })
}
