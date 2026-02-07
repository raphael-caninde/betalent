import * as Avatar from '@radix-ui/react-avatar'
import { formatCurrency } from '@/shared/lib/currency-formatter'

type ProductInfoPaymentProps = {
  image?: string
  name: string
  value: number
  transactionId: string
}

export const ProductInfoPayment = ({ name, value, image }: ProductInfoPaymentProps) => {
  const finalValue = value / 100

  return (
    <div className="flex w-full flex-row gap-6 rounded-lg bg-background p-4 sm:p-6">
      <div className="flex h-[80px] w-full flex-row justify-between sm:max-w-[80px]">
        <Avatar.Root>
          <Avatar.Image
            alt={name}
            src={image}
            className="h-[80px] w-full max-w-[80px] rounded-lg object-cover"
          />
        </Avatar.Root>
      </div>

      <div className="flex w-full flex-col justify-between gap-4">
        <h2 className="font-manrope font-medium text-[13px] text-gray-900 leading-[120%]">
          {name}
        </h2>

        <p className="font-manrope font-semibold text-gray-900 text-xs leading-[120%]">
          {formatCurrency(finalValue)}
        </p>
      </div>
    </div>
  )
}
