import { useMutation } from '@tanstack/react-query'
import { adminRepository } from '@/shared/api/admin-repository'
import { queryClient } from '@/shared/lib/query-client'

interface UpdateParams {
  id: string
  updateProductBody: {
    status: 'pending' | 'refused' | 'blocked' | 'approved'
    refusedReason?: string[]
    internalNotes?: string
  }
}

export function useUpdateProductMutation() {
  return useMutation({
    mutationFn: ({ id, updateProductBody }: UpdateParams) =>
      adminRepository.updateProduct(id, updateProductBody),
    onSuccess(_, id, updateProductBody) {
      void queryClient.invalidateQueries({
        queryKey: ['product', id, updateProductBody],
      })
    },
  })
}
