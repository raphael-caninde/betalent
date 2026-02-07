import { useMutation } from '@tanstack/react-query'
import { productRepository } from '@/shared/api/product-repository'
import { queryClient } from '@/shared/api/query-client'

export function useAddProductMutation() {
  return useMutation({
    mutationFn: productRepository.createProduct,
    onSuccess(_data, { projectId }, _context) {
      void queryClient.refetchQueries({
        queryKey: ['products', { projectId }],
      })
    },
  })
}
