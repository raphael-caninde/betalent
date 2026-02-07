import * as Avatar from '@radix-ui/react-avatar'
import type { ProductItem } from '@/widgets/editor-right-checkout/settings-drawer-checkout/config-manager/product'
import { Close, PlusCircle } from '../icons'

interface OrderBumpCardProps {
  product: ProductItem
  isSelected: boolean
  onSelect: () => void
}

export const OrderBumpCard = ({ product, isSelected, onSelect }: OrderBumpCardProps) => {
  return (
    <div className="flex w-full items-center justify-between p-4">
      <div className="flex items-center justify-center gap-4">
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

        <div className="flex flex-col items-start justify-center gap-2">
          <p className="-tracking-[0.5px] font-manrope font-medium text-[#363940] text-[13px] leading-[120%]">
            {product.name}
          </p>
          <p className="-tracking-[0.02em] font-manrope font-semibold text-[#7A8696] text-sm leading-[120%]">
            {product.variation} variante
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center gap-4">
        <p className="font-manrope font-medium text-[#717984] text-xs leading-[150%]">
          {new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          }).format(product.value / 100)}
        </p>
        <button type="button" onClick={onSelect}>
          {isSelected ? (
            <Close width={16} height={16} className="stroke-[#A81914]" />
          ) : (
            <PlusCircle width={16} height={16} className="stroke-[#2314a8]" />
          )}
        </button>
      </div>
    </div>
  )
}
