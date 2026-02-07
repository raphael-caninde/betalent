import { useMutation, useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'
import { useRouter } from 'vue-router'

import { DateHelpers, TimeHelpers } from '@/core/infra/helpers/date-helpers'
import { useWebjasperToast } from '@/core/infra/helpers/toast'
import useResetCreateGondolaStore from '@/core/model/hooks/use-reset-create-gondola-store'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { CreateOrEditPlanogramService } from '@/infra/services/planogram/create-or-edit-planogram-service'

import type {
  GetHistoryByIdParams,
  SearchProductsParams
} from '../../../models/planogram/create-or-edit-planogram-models'

export function CreateOrEditPlanogramFactory() {
  const { isWebjasper } = useVerifyUserGroup()
  const router = useRouter()
  const { error, success: successToast } = useWebjasperToast()

  const useCreateOrEditPlanogram = {
    useSearchProducts: (params: ComputedRef<SearchProductsParams>) => {
      return useQuery({
        queryKey: ['search-products', params],
        queryFn: () =>
          isWebjasper.value
            ? CreateOrEditPlanogramService.webjasper.searchProducts(toValue(params))
            : CreateOrEditPlanogramService.tenant.searchProducts(toValue(params)),
        enabled: () => {
          return !!toValue(params).search
        }
      })
    },
    useGetOnePlanogram: () => {
      return useMutation({
        mutationFn: isWebjasper.value
          ? CreateOrEditPlanogramService.webjasper.created
          : CreateOrEditPlanogramService.tenant.created,
        onError: () => {
          useResetCreateGondolaStore()
          router.push({ query: {} })
          error('Não foi possível carregar o planograma!')
        }
      })
    },
    useGeneratePlanogram: () => {
      return useMutation({
        mutationFn: isWebjasper.value
          ? CreateOrEditPlanogramService.webjasper.generate
          : CreateOrEditPlanogramService.tenant.generate,
        onError: () => {
          useResetCreateGondolaStore()
          router.push({ query: {} })
          error('Não foi possível carregar o planograma!')
        }
      })
    },
    useActivatePlanogram: () => {
      return useMutation({
        mutationFn: isWebjasper.value
          ? CreateOrEditPlanogramService.webjasper.activate
          : CreateOrEditPlanogramService.tenant.activate,
        onSuccess: (_, { date }) => {
          if (!date) {
            successToast('Você liberou o planograma.', 'Planograma Enviado!')
          } else {
            successToast(
              `Você agendou a liberação do planograma para o dia ${DateHelpers.isoToLocaleDateString(`${date}`)} às ${TimeHelpers.isoToLocaleTimeString(`${date}`)}.`,
              'Planograma Enviado!'
            )
          }
        },
        onError: () => {
          error('Não foi possível ativar o planograma!')
        }
      })
    },
    useDeactivatePlanogram: () => {
      return useMutation({
        mutationFn: isWebjasper.value
          ? CreateOrEditPlanogramService.webjasper.deactivate
          : CreateOrEditPlanogramService.tenant.deactivate,
        onSuccess: () => {
          successToast('Planograma desativado com sucesso!')
        },
        onError: () => {
          error('Não foi desativar o planograma!')
        }
      })
    },
    useSavePlanogram: () => {
      return useMutation({
        mutationFn: isWebjasper.value
          ? CreateOrEditPlanogramService.webjasper.save
          : CreateOrEditPlanogramService.tenant.save,
        onSuccess: () => {
          successToast('Planograma salvo com sucesso!')
        },
        onError: () => {
          error('Não foi possível salvar o planograma!')
        }
      })
    },
    useGetHistoryById: (params: ComputedRef<GetHistoryByIdParams>) => {
      return useQuery({
        queryKey: ['get-history-by-id', params],
        queryFn: () => CreateOrEditPlanogramService.webjasper.getHistoryById(toValue(params)),
        enabled: () => {
          return isWebjasper.value && !!params.value.historyId
        }
      })
    }
  }

  return useCreateOrEditPlanogram
}
