import { cn } from '@/shared/lib/classnames'
import Icons from '../icons'

type CardBrandInfo = {
  brand: string
  brandName: string
  gaps: number[]
  lenghts: number[]
  mask: string
  cvv: number
  brandImage: string
  possibleBrands: string[]
}

export interface CreditCardProps {
  info?: CardBrandInfo
  cardName?: string
  cardNumber?: string
  expiryDate?: string
  cvv?: string
  rotateCard?: boolean
}

function formatterCardNumber(
  cardNumber: string | undefined,
  cardLengths?: number[],
  gaps?: number[],
): string {
  if (!cardNumber) return '0000 0000 0000 0000'

  if (cardLengths && gaps) {
    const baseCardLength = Math.max(cardLengths?.[0] ?? 0, cardNumber.replace(/\s/g, '').length)
    let formattedCardNumber = '0'.repeat(baseCardLength)

    const cardNumberWithoutSpaces = cardNumber.replace(/\s/g, '')
    let index = 0
    for (let i = 0; i < formattedCardNumber.length; i++) {
      if (formattedCardNumber[i] === '0' && index < cardNumberWithoutSpaces.length) {
        formattedCardNumber =
          formattedCardNumber.slice(0, i) +
          cardNumberWithoutSpaces[index] +
          formattedCardNumber.slice(i + 1)
        index++
      }
    }

    gaps.forEach((gap, idx) => {
      const adjustedGap = gap + idx
      if (adjustedGap < formattedCardNumber.length) {
        formattedCardNumber = `${formattedCardNumber.slice(0, adjustedGap)} ${formattedCardNumber.slice(adjustedGap)}`
      }
    })

    return formattedCardNumber
  }

  const numbersOnly = cardNumber.replace(/\s/g, '')
  const formattedNumbers = numbersOnly.slice(0, 16).padEnd(16, '0')
  return formattedNumbers.replace(/(\d{4})/g, '$1 ').trim()
}

const brands = {
  mastercard: {
    brand: <Icons.MasterCard />,
  },
  visa: {
    brand: <Icons.Visa />,
  },
  elo: {
    brand: <Icons.Elo />,
  },
  diners: {
    brand: <Icons.Dinersclub />,
  },
  hipercard: {
    brand: <Icons.Hipercard />,
  },
}

export default function CreditCard({
  info,
  cardName,
  cardNumber,
  expiryDate,
  cvv,
  rotateCard,
}: CreditCardProps) {
  const formattedCardNumber = formatterCardNumber(cardNumber, info?.lenghts, info?.gaps)

  return (
    <div className="perspective m-auto h-[260px] w-full max-w-[510px]">
      <div className={cn('card-inner relative h-full w-full', rotateCard && 'rotate-y-180')}>
        <div
          className={cn(
            'front absolute top-0 left-0 h-full w-full overflow-hidden rounded-2xl bg-[#1F2123] fill-current px-5 py-6 transition-all duration-300',
          )}
        >
          <div className="flex items-center justify-between">
            <Icons.ChipLight />
            {info?.brand && brands[info.brand as keyof typeof brands]?.brand}
          </div>
          <div className="mt-10 flex items-center justify-between">
            <p className="font-normal text-[#FFFFFFB2] text-xs tracking-[3.60px] text-opacity-70">
              {formattedCardNumber}
            </p>
          </div>
          <div className="flex items-center justify-between pt-[25px]">
            <p className="max-w-[163px] overflow-hidden whitespace-nowrap font-normal text-[#FFFFFFB2] text-[10px] text-overflow-ellipsis uppercase tracking-[3px] text-opacity-70">
              {cardName || 'Nome do titular'}
            </p>
            <p className="font-normal text-[#FFFFFFB2] text-[10px] tracking-[3px] text-opacity-70">
              {expiryDate || '00 / 00'}
            </p>
          </div>
        </div>
        <div
          className={cn(
            'back h-full w-full rotate-y-180 overflow-hidden rounded-2xl bg-[#1F2123] transition-all duration-300',
          )}
        >
          <div
            className={cn(
              'mt-[87px] flex h-[38px] max-w-[232px] items-center justify-end rounded-r-lg bg-[#3a3c3f] pr-[14px] text-[#FFFFFFB2] text-[10px] tracking-[3px] transition-all duration-300',
            )}
          >
            {cvv || '000'}
          </div>
        </div>
      </div>
    </div>
  )
}
