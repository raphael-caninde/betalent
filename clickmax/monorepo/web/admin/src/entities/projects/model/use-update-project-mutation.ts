import { useMutation } from '@tanstack/react-query'
import { adminRepository } from '@/shared/api/admin-repository'
import { queryClient } from '@/shared/lib/query-client'

interface UpdateParams {
  id: string
  updateProjectBody: {
    status: 'pending' | 'refused' | 'blocked' | 'approved'
    refusedReason?: string[]
    internalNotes?: string
  }
}

export function useUpdateProjectMutation() {
  return useMutation({
    mutationFn: ({ id, updateProjectBody }: UpdateParams) =>
      adminRepository.updateProjectStatus(id, updateProjectBody),
    onSuccess(_, id, updateProjectBody) {
      void queryClient.invalidateQueries({
        queryKey: ['list-project', id, updateProjectBody],
      })
    },
  })
}
