import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { AuditingService } from '../../infra/auditing-service'

export function useUpdateProductsRupture() {
  const { success: successToast } = useWebjasperToast()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: AuditingService.update,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['planograms-products'] })
      queryClient.invalidateQueries({ queryKey: ['product-audit-chart'] })
      queryClient.invalidateQueries({ queryKey: ['planogram-products'] })
      successToast(data)
    }
  })
}
