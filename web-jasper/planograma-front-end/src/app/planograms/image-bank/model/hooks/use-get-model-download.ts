import { useQuery } from '@tanstack/vue-query'

import { ImageBankService } from '../../infra/image-bank-service'

export function useGetDownloadTemplate() {
  return useQuery({
    queryKey: ['model-download'],
    queryFn: ImageBankService.downloadTemplate
  })
}
