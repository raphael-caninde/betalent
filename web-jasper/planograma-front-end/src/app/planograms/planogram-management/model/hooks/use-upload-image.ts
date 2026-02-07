import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { ExecutionService } from '../../infra/execution-service'

export function useUploadImage() {
  const { success: successToast } = useWebjasperToast()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ExecutionService.uploadImage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/planogram/execution'] })
      successToast('Imagem anexada com sucesso.')
    }
  })
}
