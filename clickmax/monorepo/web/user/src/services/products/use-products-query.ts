import type { GetProducts2xxItem } from '@clickmax/products-sdk'
import { type UseQueryOptions, useQuery } from '@tanstack/react-query'
import { productsRepository } from '@/repository/products-repository'
import { baseQueryOptions } from '@/shared/api/query-client'

export function useProductQuery({ id }: { id: string }) {
  return useQuery({
    queryKey: ['product', id],
    queryFn: () => productsRepository.getOffer(id),
    ...baseQueryOptions,
  })
}

export function useProductsQuery(
  { projectId }: { projectId?: string },
  options?: Partial<UseQueryOptions<GetProducts2xxItem[], Error>>,
) {
  return useQuery({
    queryKey: ['products', projectId],
    queryFn: () => productsRepository.getProducts({ projectId }),
    ...baseQueryOptions,
    ...options,
  })
}

export function useCoProductsQuery() {
  return useQuery({
    queryKey: ['coproducts'],
    queryFn: () => productsRepository.getCoproductions(),
    ...baseQueryOptions,
  })
}

export function useGetListInternalProductsQuery() {
  return useQuery({
    queryKey: ['list-internal-products'],
    queryFn: () => productsRepository.getInternalProducts(),
    ...baseQueryOptions,
  })
}

export function useGetListSupportEmailQuery() {
  return useQuery({
    queryKey: ['list-support-emails'],
    queryFn: () => productsRepository.getSupportEmail(),
    ...baseQueryOptions,
  })
}
