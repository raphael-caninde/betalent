import type { BlockUsersBody, GetClientsParams, UnblockUsersBody } from '@clickmax/admin-sdk'
import { useMutation } from '@tanstack/react-query'
import { adminRepository } from '@/shared/api/admin-repository'
import { queryClient } from '@/shared/lib/query-client'

export function useBlockUsersMutation() {
  return useMutation({
    mutationFn: ({ clientIds }: BlockUsersBody) => adminRepository.blockUsers({ clientIds }),
    onSuccess(_) {
      void queryClient.invalidateQueries({
        queryKey: ['block-users'],
      })
    },
  })
}

export function useUnblockUsersMutation() {
  return useMutation({
    mutationFn: ({ clientIds }: UnblockUsersBody) => adminRepository.unblockUsers({ clientIds }),
    onSuccess(_) {
      void queryClient.invalidateQueries({
        queryKey: ['unblock-users'],
      })
    },
  })
}

export function useListClientsMutation() {
  return useMutation({
    mutationFn: (filters: GetClientsParams) => adminRepository.getClients(filters),
    onSuccess(_) {
      void queryClient.invalidateQueries({
        queryKey: ['list-clients'],
      })
    },
  })
}
