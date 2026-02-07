import { useMutation } from '@tanstack/react-query'
import type { DomainListPayload } from '@/repository/domain-repository'
import { domainRepository } from '@/repository/domain-repository'
import { hermesRepository } from '@/repository/hermes-repository'
import { baseQueryOptions, queryClient } from '@/shared/api/query-client'

export function useDomainListMutation() {
  return useMutation({
    mutationKey: ['list-domains'],
    mutationFn: ({ page, perPage, column, order, projectId, origin, status }: DomainListPayload) =>
      domainRepository.listAll({
        page,
        perPage,
        column,
        order,
        projectId,
        origin,
        status,
      }),
    ...baseQueryOptions,
  })
}

export function useDomainCreateMutation() {
  return useMutation({
    mutationKey: ['create-domain'],
    mutationFn: ({ name, projectId }: { name: string; projectId?: string }) =>
      domainRepository.create({
        name,
        projectId,
      }),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['list-domains'] })
    },
  })
}

export function useResellerClubSubdomainMutation() {
  return useMutation({
    mutationKey: ['reseller-club-domain'],
    mutationFn: ({ name }: { name: string }) =>
      domainRepository.resellerClubSubdomain({
        name,
      }),
    ...baseQueryOptions,
  })
}

export function useGetEntriDataMutation() {
  return useMutation({
    mutationKey: ['get-entri-data'],
    mutationFn: ({ subdomain, project }: { subdomain: string; project?: string }) =>
      domainRepository.getEntriData({ subdomain, project }),
    ...baseQueryOptions,
  })
}

export function useVerifyDomainMutation() {
  return useMutation({
    mutationKey: ['verify-domain'],
    mutationFn: ({ domainId }: { domainId: string }) => hermesRepository.verifyDomain(domainId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['show-domain'] })
      void queryClient.invalidateQueries({ queryKey: ['list-domains'] })
    },
    ...baseQueryOptions,
  })
}

export function useTestConnectionMutation() {
  return useMutation({
    mutationKey: ['test-connection'],
    mutationFn: ({ domainId }: { domainId: string }) =>
      domainRepository.testConnection({ domainId }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['show-domain'] })
      void queryClient.invalidateQueries({ queryKey: ['list-domains'] })
    },
    ...baseQueryOptions,
  })
}

export function useEditDomainMutation() {
  return useMutation({
    mutationKey: ['edit-domain'],
    mutationFn: ({
      domainId,
      options,
      pageId,
      projectId,
    }: {
      domainId: string
      options?: object
      pageId?: string | null
      projectId?: string | null
    }) => domainRepository.editDomain({ domainId, options, pageId, projectId }),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['show-domain'] })
      void queryClient.invalidateQueries({ queryKey: ['list-domains'] })
    },
  })
}

export function useDeleteDomainMutation() {
  return useMutation({
    mutationKey: ['delete-domain'],
    mutationFn: ({ domainId }: { domainId: string }) => domainRepository.deleteDomain({ domainId }),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['list-domains'] })
    },
  })
}
