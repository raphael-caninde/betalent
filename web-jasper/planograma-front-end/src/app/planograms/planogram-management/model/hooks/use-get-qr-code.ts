import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, type Ref, toValue } from 'vue'

import { QrCodeService } from '../../infra/qr-code-service'
import type { QrCodeQueryParams } from '../models/qr-code'

export function useGetQrCode(params: ComputedRef<QrCodeQueryParams>, enabled?: Ref<boolean>) {
  return useQuery({
    queryKey: ['planogram-qr-code', params],
    queryFn: () => QrCodeService.list(toValue(params)),
    enabled: () => {
      return enabled?.value ?? true
    }
  })
}
