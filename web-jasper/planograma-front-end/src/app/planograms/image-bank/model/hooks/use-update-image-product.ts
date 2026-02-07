import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { ImageBankService } from '../../infra/image-bank-service'

export function useUpdateImageProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ImageBankService.updateImageProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['image-bank'] })
    }
  })
}
