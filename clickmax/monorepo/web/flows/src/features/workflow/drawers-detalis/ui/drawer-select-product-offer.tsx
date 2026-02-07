import type { ReactNode } from 'react'
import { useGetProductByIdQuery } from '@/entities/product/model/use-get-product-by-id-query'
import { SelectProduct } from '@/entities/product/ui/select-product'
import { SelectProductOffer } from '@/entities/product/ui/select-product-offer'

export interface DrawerSelectProductOfferProps {
  projectId: string | undefined
  productLabel: string
  productLink?: ReactNode
  productId?: string
  onProductChange: (productId: string) => void
  offerLabel: string
  offerLink?: ReactNode
  offerId?: string
  onOfferChange: (offerId: string) => void
}

export function DrawerSelectProductOffer(props: DrawerSelectProductOfferProps) {
  const {
    projectId,
    productId,
    productLabel,
    productLink,
    onProductChange,
    offerId,
    offerLabel,
    offerLink,
    onOfferChange,
  } = props

  const { data: product } = useGetProductByIdQuery(productId)
  const offers = product?.offers ?? []

  return (
    <div className="flex h-full w-full flex-col space-y-8">
      <div className="flex h-full flex-col items-start gap-4">
        <h2 className="font-semibold text-[#565c61]">{productLabel}</h2>

        <SelectProduct
          projectId={projectId}
          defaultValue={productId}
          onValueChange={onProductChange}
        />

        {productLink}
      </div>

      {productId ? (
        <div className="flex h-full flex-col items-start gap-4">
          <h2 className="font-semibold text-[#565c61]">{offerLabel}</h2>

          <SelectProductOffer
            options={offers}
            defaultValue={offerId}
            onValueChange={onOfferChange}
          />

          {offerLink}
        </div>
      ) : null}
    </div>
  )
}
