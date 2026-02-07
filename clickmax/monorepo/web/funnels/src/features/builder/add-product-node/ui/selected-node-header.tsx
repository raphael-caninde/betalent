import { useTranslation } from 'react-i18next'
import { getOffer } from '@/entities/product/lib/product-helpers'
import type { Product } from '@/entities/product/model/product-contracts'
import type { PossibleNode } from '@/shared/model/node-contracts'
import { SheetHeader } from '@/shared/ui/sheet'

interface SelectedNodeHeaderProps {
  source: PossibleNode | undefined
  products: Product[]
}

export function SelectedNodeHeader({ source, products }: SelectedNodeHeaderProps) {
  const { t } = useTranslation()
  return source && 'offerId' in source.data ? (
    <SheetHeader className="border-gray-100 border-b-4 px-8 py-7">
      <div>
        <p className="font-semibold text-gray-600 text-xs uppercase">{t('common.selectedPage')}</p>
        <p className="mt-2 font-semibold text-base text-black-base">
          {
            getOffer(
              products.flatMap((product) => product.offers),
              source.data.offerId!,
            )?.name
          }
        </p>
      </div>
    </SheetHeader>
  ) : null
}
