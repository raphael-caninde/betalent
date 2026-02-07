import { useGetProductsQuery } from '@/entities/product/model/use-get-products-query'
import { useCombineImportedStepData } from '@/features/workflow/step-base/model/step-data/use-combine-imported-step-data'

export function useStepOfferList(projectId: string | undefined, productId: string | undefined) {
  const { data: products, ...query } = useGetProductsQuery(projectId)
  const product = products?.find((p) => p.id === productId)

  const combinedData = useCombineImportedStepData(product?.offers)

  return { data: combinedData, ...query }
}
