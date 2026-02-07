import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { type CepParams, CepService } from '@/core/infra/service/cep-service'

export function useGetCep(params: ComputedRef<CepParams>) {
  return useQuery({
    queryKey: ['get-cep', params],
    queryFn: () => CepService.getCep(toValue(params)),
    enabled: () => params.value.cep.length === 8
  })
}
