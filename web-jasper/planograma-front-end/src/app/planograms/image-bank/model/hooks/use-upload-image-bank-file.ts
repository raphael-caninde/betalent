import { useMutation } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { ImageBankService } from '../../infra/image-bank-service'

export function useUploadImageBankFile() {
  const { success: successToast } = useWebjasperToast()

  return useMutation({
    mutationFn: ImageBankService.uploadFile,
    onSuccess: () => {
      successToast(
        `A planilha de produtos foi anexada com sucesso.`,
        'Planilha de pordutos anexada!'
      )
    }
  })
}
