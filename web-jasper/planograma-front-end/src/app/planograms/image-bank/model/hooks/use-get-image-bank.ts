import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { ImageBankService } from '../../infra/image-bank-service'
import type { ImageBankParams } from '../models/image-library'

export function useGetImageBank(
  params: ComputedRef<ImageBankParams>,
  enabled: ComputedRef<boolean>
) {
  return useQuery({
    queryKey: ['image-bank', params],
    queryFn: () => ImageBankService.list(toValue(params)),
    enabled: () => {
      const companyIdExist = !!toValue(params).companyId

      return toValue(enabled) && companyIdExist
    }
  })
}
