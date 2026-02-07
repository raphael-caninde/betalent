import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { ImageBankService } from '../../infra/image-bank-service'

export function useUpdateProductDimension() {
  const queryClient = useQueryClient()
  const { success: successToast, error: errorToast } = useWebjasperToast()
  return useMutation({
    mutationFn: ImageBankService.updateProduct,
    onSuccess: () => {
      successToast(`A imagem foi alterada com sucesso.`, 'Imagem alterada!')

      queryClient.invalidateQueries({ queryKey: ['image-bank'] })
    },
    onError: () => {
      errorToast('Não foi possível editar as dimensões do produto.')
    }
  })
}
