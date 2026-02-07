import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { StoreService } from '../../infra/store-service'
import type { CompanyCreateStoreData } from '../models/store'

export function useCreateStoreWebJasper() {
  const { success, error } = useWebjasperToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      companyId,
      storeData
    }: {
      companyId: number
      storeData: CompanyCreateStoreData
    }) => StoreService.createStoreWebJasper(companyId, storeData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['storesWebJasper'] })
      success('Loja cadastrada!', 'A loja foi cadastrada com sucesso.')
    },
    onError: (err) => {
      error('Erro ao cadastrar loja', err.message)
    }
  })
}
