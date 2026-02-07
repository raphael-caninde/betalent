import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { StoreService } from '../../infra/store-service'
import type { CompanyUpdateStoreData } from '../models/store'

export function useUpdateStoreWebJasper() {
  const queryClient = useQueryClient()
  const { success, error } = useWebjasperToast()

  const updateStoreMutation = useMutation({
    mutationFn: ({
      companyId,
      storeData
    }: {
      companyId: number
      storeData: CompanyUpdateStoreData
    }) => StoreService.updateStoreWebJasper(companyId, storeData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['storeWebJasper'] })
      success('Edições salvas!', 'As informações foram editadas e salvas com sucesso.')
    },
    onError: (err) => {
      error('Erro ao atualizar loja', err.message)
    }
  })

  return { mutate: updateStoreMutation.mutate }
}
