import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { ManagePlanogramsService } from '../../infra/manage-planograms-service'
export function useManagePlanogramRegister() {
  const { success: successToast } = useWebjasperToast()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ManagePlanogramsService.register,
    onSuccess: (_, { name }) => {
      successToast(`Seu planograma foi renomeado para ${name}!`, 'Planograma atualizado!')
      queryClient.invalidateQueries({ queryKey: ['list-planograms'] })
    }
  })
}
