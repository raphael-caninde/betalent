import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import {
  type FilterPlanogramsTenantQueryParams,
  FiltersServiceTenant,
  type ProductsSupplierQueryParams
} from '@/core/infra/service/filters-service-tenant'

export const FilterHooks = {
  tenant: {
    useGetCategories: () => {
      return useQuery({
        queryKey: ['categories-filter-tenant'],
        queryFn: () => FiltersServiceTenant.categories()
      })
    },
    useGetSubCategories: (params: ComputedRef<{ categories?: string[] }>) => {
      return useQuery({
        queryKey: ['sub-categories-filter-tenant', params],
        queryFn: () => FiltersServiceTenant.subCategories(toValue(params)),
        enabled: () => {
          const paramsToValue = toValue(params)
          return !!paramsToValue?.categories?.length
        }
      })
    },
    useGetSegments: (
      params: ComputedRef<{
        categories?: string[]
        subCategories?: string[]
      }>
    ) => {
      return useQuery({
        queryKey: ['segments-filter-tenant', params],
        queryFn: () => FiltersServiceTenant.segment(toValue(params)),
        enabled: () => {
          const paramsToValue = toValue(params)
          return !!paramsToValue?.categories?.length && !!paramsToValue?.subCategories?.length
        }
      })
    },
    useGetSubSegments: (
      params: ComputedRef<{
        categories?: string[]
        subCategories?: string[]
        segments?: string[]
      }>
    ) => {
      return useQuery({
        queryKey: ['sub-segments-filter-tenant', params],
        queryFn: () => FiltersServiceTenant.subSegment(toValue(params)),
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
    useGetProducts: (
      params: ComputedRef<{
        categories?: string[]
        subCategories?: string[]
        segments?: string[]
        subSegments?: string[]
      }>
    ) => {
      return useQuery({
        queryKey: ['products-filter-tenant', params],
        queryFn: () => FiltersServiceTenant.product(toValue(params)),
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
    useGetStores: (enabled: ComputedRef<boolean>) => {
      return useQuery({
        queryKey: ['stores-filter-tenant'],
        queryFn: FiltersServiceTenant.stores,
        enabled: () => {
          return toValue(enabled)
        }
      })
    },
    useGetKeyIds: (enabled: ComputedRef<boolean>) => {
      return useQuery({
        queryKey: ['key-ids'],
        queryFn: FiltersServiceTenant.keyId,
        enabled: () => {
          return toValue(enabled)
        }
      })
    },
    useGetProductsSupplier: (params: ComputedRef<ProductsSupplierQueryParams>) => {
      return useQuery({
        queryKey: ['products-supplier', params],
        queryFn: () => FiltersServiceTenant.products(toValue(params)),
        enabled: () => {
          return !!toValue(params).supplierIds?.length
        }
      })
    },
    useGetFlags: (enabled?: ComputedRef<boolean>) => {
      return useQuery({
        queryKey: ['flags-filter-tenant'],
        queryFn: FiltersServiceTenant.flags,
        enabled: () => {
          return toValue(enabled)
        }
      })
    },
    useGetPlanograms: (
      params?: ComputedRef<FilterPlanogramsTenantQueryParams>,
      enabled?: ComputedRef<boolean>
    ) => {
      return useQuery({
        queryKey: ['planograms-filter-tenant', params],
        queryFn: () => FiltersServiceTenant.planograms(toValue(params)),
        enabled: () => {
          return toValue(enabled)
        }
      })
    },
    useGetSuppliers: (enabled: ComputedRef<boolean>) => {
      return useQuery({
        queryKey: ['suppliers-filter-tenant'],
        queryFn: FiltersServiceTenant.suppliers,
        enabled: () => {
          return toValue(enabled)
        }
      })
    },
    useGetClassifications: (enabled: ComputedRef<boolean>) => {
      return useQuery({
        queryKey: ['classifications-filter-tenant'],
        queryFn: FiltersServiceTenant.classifications,
        enabled: () => {
          return toValue(enabled)
        }
      })
    },
    useGetUsers: (enabled: ComputedRef<boolean>) => {
      return useQuery({
        queryKey: ['users-filter-tenant'],
        queryFn: FiltersServiceTenant.users,
        enabled: () => {
          return toValue(enabled)
        }
      })
    }
  }
}
