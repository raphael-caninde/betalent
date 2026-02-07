import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { ImageBankService } from '../../infra/image-bank-service'

export function useUpdateMultipleProductsDimension() {
  const queryClient = useQueryClient()
  const { success: successToast } = useWebjasperToast()

  return useMutation({
    mutationFn: ImageBankService.updateMultipleProducts,
    onSuccess: () => {
      successToast(`As imagens foram atualizadas com sucesso.`, 'Imagens Atualizadas!')
      queryClient.invalidateQueries({ queryKey: ['image-bank'] })
    }
  })
}
