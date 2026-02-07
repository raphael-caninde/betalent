import { useMutation } from '@tanstack/react-query'
import { adminRepository } from '@/shared/api/admin-repository'
import { queryClient } from '@/shared/lib/query-client'

interface UpdateParams {
  id: string
  updateFeaturedProjectBody: {
    isFeatured: boolean
  }
}

export function useUpdateFeaturedProjectMutation() {
  return useMutation({
    mutationFn: ({ id, updateFeaturedProjectBody }: UpdateParams) =>
      adminRepository.updateFeaturedProjectStatus(id, updateFeaturedProjectBody),
    onSuccess(_, id, updateFeaturedProjectBody) {
      void queryClient.invalidateQueries({
        queryKey: ['list-project', id, updateFeaturedProjectBody],
      })
    },
  })
}
