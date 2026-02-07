import * as Avatar from '@radix-ui/react-avatar'
import { Button } from '../button'

type SelectableProductCardProps = {
  product: {
    id: string
    value: number
    srcImage: string
    name: string
  }
  isSelected?: boolean
  onSelect?: () => void
  onRemove?: () => void
}

export const SelectableProductCard = ({
  product,
  isSelected,
  onSelect,
  onRemove,
}: SelectableProductCardProps) => {
  const handleSelect = () => {
    if (onSelect) {
      onSelect()
    }
  }

  const handleRemove = () => {
    if (onRemove) {
      onRemove()
    }
  }

  return (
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

        {isSelected ? (
          <Button
            variant="outline"
            color="black"
            className="h-[50px] max-w-[134px]"
            onClick={handleRemove}
          >
            Remover
          </Button>
        ) : (
          <Button
            variant="outline"
            color="black"
            className="h-[50px] max-w-[134px]"
            onClick={handleSelect}
          >
            Adicionar
          </Button>
        )}
      </div>
    </div>
  )
}
