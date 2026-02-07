/* eslint-disable boundaries/element-types */
import * as Avatar from '@radix-ui/react-avatar'
import * as RadioGroup from '@radix-ui/react-radio-group'
import { useEffect, useState } from 'react'
import { usePageContext } from '@/entities/page/model/context'
import { ProductHttpClient } from '@/shared/api/http-client'
import { ProductRepositoryImpl } from '@/shared/api/product-repository'
import type { ProductItem } from '@/widgets/editor-right-checkout/settings-drawer-checkout/config-manager/product'
import { useCheckoutContext } from '@/widgets/editor-right-checkout/settings-drawer-checkout/use-checkout-context/use-ui-context'

type SelectableProductCardProps = {
  product: {
    id: string
    value: number
    srcImage: string
    name: string
    offerId: string
  }
}

const SelectableProductCard = ({ product }: SelectableProductCardProps) => {
  return (
    <div className="flex items-center">
      <RadioGroup.Item
        className='flex h-[20px] w-full max-w-[20px] items-center justify-center gap-3 rounded-2xl border border-gray-500 data-[state="checked"]:border-primary-800 data-[state="checked"]:bg-gray-100'
        value={product.offerId}
        id={product.name}
      >
        <RadioGroup.Indicator className="h-3 w-3 rounded-full bg-primary-800" />
      </RadioGroup.Item>

      <div className="flex w-full items-center gap-4 p-4">
        <Avatar.Root className="AvatarRoot">
          <Avatar.Image
            className="h-[56px] min-w-[56px] max-w-[56px] rounded-lg object-cover"
            src={product.srcImage}
            alt="Imagem do produto"
          />
          <Avatar.Fallback
            className="flex h-[56px] w-[56px] items-center justify-center rounded-lg bg-[#dbdfe8] object-cover font-bold font-manrope text-primary-800 text-xl"
            delayMs={600}
          >
            {product.name.charAt(0).toUpperCase()}
          </Avatar.Fallback>
        </Avatar.Root>
        <div className="flex w-full items-center justify-between gap-1">
          <div className="flex w-full flex-col gap-4">
            <h4 className="font-manrope font-medium text-[13px] text-black-base leading-[120%]">
              {product.name}
            </h4>
            <p className="font-manrope font-medium text-[12px] text-gray-600 leading-[150%]">
              {new Intl.NumberFormat('pt-BR', {
                style: 'currency',
                currency: 'BRL',
              }).format(product.value / 100)}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export interface EditorColumnFieldProps {
  label: string
  canClear: boolean
  value: string
  handleReset: () => void
  onChange: (value: string) => void
  max: number
  min: number
}

export function EditorCheckmarkOrderBumpField({ value, onChange }: EditorColumnFieldProps) {
  const [selectedProduct, setSelectedProduct] = useState<string>(value)
  const [listProduct, setListProduct] = useState<ProductItem[]>([])

  const { snapshot: pageSnapshot } = usePageContext()

  const { snapshot: checkoutSnapshot } = useCheckoutContext()

  const repo = new ProductRepositoryImpl({ httpClient: ProductHttpClient })

  const handleSelectProduct = (product: string) => {
    setSelectedProduct(product)
    setListProduct(listProduct.filter((item) => item.id !== product))
    onChange(product)
  }

  useEffect(() => {
    const fetchData = async () => {
      const response = await repo.list({
        projectId: pageSnapshot.show.data!.projectId,
      })

      const productId = checkoutSnapshot.product.id
      const orderBumpIds = checkoutSnapshot.orderBump.ids

      const newProducts = response.data.flatMap((productMap) =>
        productMap.offers.map((offer, offerIndex) => ({
          id: productMap.id,
          hash: offer.hash,
          value: offer.newPrice ? offer.newPrice : offer.originalPrice,
          srcImage: offer.thumbnail,
          name: productMap.name,
          offerId: offer.id,
          variation: offerIndex + 1,
        })),
      )

      setListProduct(
        newProducts.filter(
          (productList) =>
            productList.id !== productId && orderBumpIds.includes(productList.offerId),
        ),
      )
    }

    if (pageSnapshot.show.data!.projectId && repo) {
      void fetchData()
    }
  }, [])

  return (
    <div className="w-full flex-1 p-4">
      <RadioGroup.Root
        className="RadioGroupRoot"
        aria-label="View density"
        value={selectedProduct}
        onValueChange={(valueChange) => {
          handleSelectProduct(valueChange)
        }}
      >
        {listProduct.length === 0 && (
          <p className="rounded-lg bg-gray-200 p-2 text-center font-manrope font-medium text-base">
            Você não possui orderBump selecionado{' '}
          </p>
        )}
        {listProduct.map((item) => (
          <SelectableProductCard key={item.id} product={item} />
        ))}
      </RadioGroup.Root>
    </div>
  )
}
