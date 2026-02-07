import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import type { ValidatePlanogramParams } from './validate-planogram-models'
import { ValidatePlanogramService } from './validate-planogram-service'

export function ValidatePlanogramHooksFactory() {
  const ValidatePlanogram = ValidatePlanogramService()
  const { success: successToast, error: errorToast } = useWebjasperToast()
  const queryClient = useQueryClient()

  return {
    useGetAllValidatePlanogram: (params: ComputedRef<ValidatePlanogramParams>) => {
      return useQuery({
        queryKey: ['validate-planograms', params],
        queryFn: () => ValidatePlanogram.getAll(toValue(params))
      })
    },
    useRejectPlanogram: () => {
      return useMutation({
        mutationFn: ValidatePlanogram.reject,
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['validate-planograms'] })
          successToast(
            'Você reprovou o planograma e ele foi enviado para a equipe realizar os ajustes necessários'
          )
        },
        onError: (error) => {
          errorToast(error.message)
        }
      })
    },
    useValidatePlanogram: () => {
      return useMutation({
        mutationFn: ValidatePlanogram.validate,
        onSuccess: (data) => {
          queryClient.invalidateQueries({ queryKey: ['validate-planograms'] })
          successToast(data)
        },
        onError: (error) => {
          errorToast(error.message)
        }
      })
    },
    useRequestPlanogramRevision: () => {
      return useMutation({
        mutationFn: ValidatePlanogram.revision,
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['validate-planograms'] })
          successToast(
            'Você solicitou que o planograma fosse revisado. Enviamos para a equipe  realizar os ajustes necessários.   '
          )
        },
        onError: (error) => {
          errorToast(error.message)
        }
      })
    }
  }
}
