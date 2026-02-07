import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { ParameterizationService } from '../../infra/parameterization-service'

export function useUpdateProductsParameterization() {
  const { success: successToast } = useWebjasperToast()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ParameterizationService.update,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['planograms-products'] })
      successToast(data)
    }
  })
}
