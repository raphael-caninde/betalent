import { useMutation, useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import {
  type MarketStructureCategories,
  type MarketStructureProductType,
  type MarketStructureSegments,
  MarketStructureService,
  type MarketStructureSubCategories,
  type MarketStructureSubSegments
} from '../../infra/market-structure-service'

export const MarketStructureHooks = {
  webjasper: {
    useGetCategories: (params: ComputedRef<MarketStructureCategories>) => {
      return useQuery({
        queryKey: ['market-structure-categories', params],
        queryFn: () => MarketStructureService.categories(toValue(params))
      })
    },
    useGetSubCategories: (params: ComputedRef<MarketStructureSubCategories>) => {
      return useQuery({
        queryKey: ['market-structure-subcategories', params],
        queryFn: () => MarketStructureService.subCategories(toValue(params)),
        enabled: () => {
          const paramsToValue = toValue(params)

          return !!paramsToValue?.categories?.length
        }
      })
    },
    useGetSegments: (params: ComputedRef<MarketStructureSegments>) => {
      return useQuery({
        queryKey: ['market-structure-segments', params],
        queryFn: () => MarketStructureService.segments(toValue(params)),
        enabled: () => {
          const paramsToValue = toValue(params)

          return !!paramsToValue?.categories?.length && !!paramsToValue?.subCategories?.length
        }
      })
    },
    useGetSubSegments: (params: ComputedRef<MarketStructureSubSegments>) => {
      return useQuery({
        queryKey: ['market-structure-subsegments', params],
        queryFn: () => MarketStructureService.subSegments(toValue(params)),
        enabled: () => {
          const paramsToValue = toValue(params)

          return (
            !!paramsToValue?.categories?.length &&
            !!paramsToValue?.subCategories?.length &&
            !!paramsToValue?.segments?.length
          )
        }
      })
    },
    useGetProductType: (params: ComputedRef<MarketStructureProductType>) => {
      return useQuery({
        queryKey: ['market-structure-product-type', params],
        queryFn: () => MarketStructureService.productType(toValue(params)),
        enabled: () => {
          const paramsToValue = toValue(params)

          return (
            !!paramsToValue?.categories?.length &&
            !!paramsToValue?.subCategories?.length &&
            !!paramsToValue?.segments?.length &&
            !!paramsToValue?.subSegments?.length
          )
        }
      })
    },
    useUpdateMarketProductData: () => {
      const { success: successToast } = useWebjasperToast()

      return useMutation({
        mutationFn: MarketStructureService.updateMarketProductData,
        onSuccess: () => {
          successToast(
            'A tabela de produtos foi enviada com sucesso!',
            'Tabela de produtos enviada!'
          )
        }
      })
    }
  }
}
