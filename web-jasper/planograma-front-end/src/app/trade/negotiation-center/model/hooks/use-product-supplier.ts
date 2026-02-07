import { computed, type ComputedRef } from 'vue'

import { FilterHooks } from '@/core/model/hooks/filters-tenant/filters-hooks'

export function useProductsSupplier(suppliers: Record<number, SupplierGroup>) {
  if (!suppliers) return

  const productsSupplierParams = computed(() => {
    return {
      supplierIds: suppliers[0]?.map(({ value }) => {
        return value
      })
    }
  })

  const { data: productsSupplierOptions } =
    FilterHooks.tenant.useGetProductsSupplier(productsSupplierParams)

  const productsSupplier2Params = computed(() => {
    return {
      supplierIds: suppliers[1]?.map(({ value }) => {
        return value
      })
    }
  })

  const { data: productsSupplier2Options } =
    FilterHooks.tenant.useGetProductsSupplier(productsSupplier2Params)

  const productsSupplier3Params = computed(() => {
    return {
      supplierIds: suppliers[2]?.map(({ value }) => {
        return value
      })
    }
  })

  const { data: productsSupplier3Options } =
    FilterHooks.tenant.useGetProductsSupplier(productsSupplier3Params)

  const productsSupplier: ComputedRef<Record<number, ProductsSupplierGroup>> = computed(() => {
    return {
      0: productsSupplierOptions.value,
      1: productsSupplier2Options.value,
      2: productsSupplier3Options.value
    }
  })

  return productsSupplier
}

interface ProductSupplier {
  value: string
  label: string
}

interface Supplier {
  value: number
  label: string
}

type ProductsSupplierGroup = ProductSupplier[] | undefined

type SupplierGroup = Supplier[] | undefined
