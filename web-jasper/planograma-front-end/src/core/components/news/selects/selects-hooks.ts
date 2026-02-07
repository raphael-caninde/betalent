import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import { arrayIsEmpty } from './components/string-to-array'
import {
  type SelectPlanogramParams,
  type SelectSegmentsParams,
  SelectsService,
  type SelectSubcategoriesParams,
  type SelectSubSegmentsParams,
  type SelectTypeOfProducts
} from './selects-services'

export function SelectsHooksFactory() {
  const { isTenant, isWebjasper } = useVerifyUserGroup()

  const useSelects = {
    useGetCompanies: () => {
      return useQuery({
        queryKey: ['select-companies'],
        queryFn: () => SelectsService.webjasper.companies(),
        enabled: () => {
          return isWebjasper.value
        }
      })
    },
    useGetStores: (companyId: ComputedRef<number>) => {
      return useQuery({
        queryKey: ['select-stores', companyId],
        queryFn: () =>
          isWebjasper.value
            ? SelectsService.webjasper.stores(toValue(companyId))
            : SelectsService.tenant.stores(),
        enabled: () => {
          return isTenant.value || !!companyId.value
        }
      })
    },
    useGetPlanograms: (params: ComputedRef<SelectPlanogramParams>) => {
      return useQuery({
        queryKey: ['select-planograms', params],
        queryFn: () =>
          isWebjasper.value
            ? SelectsService.webjasper.planograms(toValue(params))
            : SelectsService.tenant.planograms(toValue(params)),
        enabled: () => {
          const hasParams = !!toValue(params).companyId && !!toValue(params).storeIds

          return isTenant.value || hasParams
        }
      })
    },
    useGetFlags: (companyId: ComputedRef<number>) => {
      return useQuery({
        queryKey: ['select-flags', companyId],
        queryFn: () =>
          isWebjasper.value
            ? SelectsService.webjasper.flags(toValue(companyId))
            : SelectsService.tenant.flags()
      })
    },
    useGetCategories: (companyId: ComputedRef<number>) => {
      return useQuery({
        queryKey: ['select-categories', companyId],
        queryFn: () =>
          isWebjasper.value
            ? SelectsService.webjasper.categories(toValue(companyId))
            : SelectsService.tenant.categories(),
        enabled: () => {
          return isTenant.value || !!companyId.value
        },
        refetchOnWindowFocus: false
      })
    },
    useGetSubCategories: (params: ComputedRef<SelectSubcategoriesParams>) => {
      return useQuery({
        queryKey: ['select-subcategories', params],
        queryFn: () =>
          isWebjasper.value
            ? SelectsService.webjasper.subcategories(toValue(params))
            : SelectsService.tenant.subcategories(toValue(params)),
        enabled: () => {
          return !arrayIsEmpty(toValue(params).categories)
        },
        refetchOnWindowFocus: false
      })
    },
    useGetSegments: (params: ComputedRef<SelectSegmentsParams>) => {
      return useQuery({
        queryKey: ['select-segments', params],
        queryFn: () =>
          isWebjasper.value
            ? SelectsService.webjasper.segments(toValue(params))
            : SelectsService.tenant.segments(toValue(params)),
        enabled: () => {
          return (
            !arrayIsEmpty(toValue(params).categories) &&
            !arrayIsEmpty(toValue(params).subcategories)
          )
        },
        refetchOnWindowFocus: false
      })
    },
    useGetSubSegments: (params: ComputedRef<SelectSubSegmentsParams>) => {
      return useQuery({
        queryKey: ['select-sub-segments', params],
        queryFn: () =>
          isWebjasper.value
            ? SelectsService.webjasper.subsegments(toValue(params))
            : SelectsService.tenant.subsegments(toValue(params)),
        enabled: () => {
          return (
            !arrayIsEmpty(toValue(params).categories) &&
            !arrayIsEmpty(toValue(params).subcategories) &&
            !arrayIsEmpty(toValue(params).segments)
          )
        },
        refetchOnWindowFocus: false
      })
    },
    useGetTypeOfProducts: (params: ComputedRef<SelectTypeOfProducts>) => {
      return useQuery({
        queryKey: ['select-type-of-products', params],
        queryFn: () =>
          isWebjasper.value
            ? SelectsService.webjasper.typeOfProducts(toValue(params))
            : SelectsService.tenant.typeOfProducts(toValue(params)),
        enabled: () => {
          return (
            !arrayIsEmpty(toValue(params).categories) &&
            !arrayIsEmpty(toValue(params).subcategories) &&
            !arrayIsEmpty(toValue(params).segments) &&
            !arrayIsEmpty(toValue(params).subsegments)
          )
        },
        refetchOnWindowFocus: false
      })
    },
    useGetNegotiationTypes: () => {
      return useQuery({
        queryKey: ['negotiations-type'],
        queryFn: () => SelectsService.tenant.negotiationTypes(),
        enabled: () => {
          return !isWebjasper.value
        }
      })
    }
  }

  return useSelects
}
