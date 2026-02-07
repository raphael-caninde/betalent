import { useMutation } from '@tanstack/react-query'
import { adminRepository } from '@/shared/api/admin-repository'
import { queryClient } from '@/shared/lib/query-client'

interface UpdateParams {
  id: string
  updateFeaturedOwnerBody: {
    isFeatured: boolean
  }
}

export function useUpdateFeaturedOwnerMutation() {
  return useMutation({
    mutationFn: ({ id, updateFeaturedOwnerBody }: UpdateParams) =>
      adminRepository.updateFeaturedOwnerStatus(id, updateFeaturedOwnerBody),
    onSuccess() {
      void queryClient.invalidateQueries({
        queryKey: ['list-owners'],
      })
    },
  })
}
