import { cn } from '@/utils/classnames'
import React from 'react'
import { Icons } from '..'

function formatterCardNumber (cardNumber, cardLenghts, gaps) {
  if (!cardNumber) return '0000 0000 0000 0000'

  if (cardLenghts && gaps) {
    const baseCardLenght = Math.max(
      cardLenghts[0],
      cardNumber.replace(/\s/g, '').length
    )
    let formatedCardNumber = '0'.repeat(baseCardLenght)

    const cardNumberWhitoutSpaces = cardNumber.replace(/\s/g, '')
    let index = 0
    for (let i = 0; i < formatedCardNumber.length; i++) {
      if (
        formatedCardNumber[i] === '0' &&
        index < cardNumberWhitoutSpaces.length
      ) {
        formatedCardNumber =
          formatedCardNumber.slice(0, i) +
          cardNumberWhitoutSpaces[index] +
          formatedCardNumber.slice(i + 1)
        index++
      }
    }

    gaps.forEach((gap, index) => {
      const adjustedGap = gap + index
      if (adjustedGap < formatedCardNumber.length) {
        formatedCardNumber =
          formatedCardNumber.slice(0, adjustedGap) +
          ' ' +
          formatedCardNumber.slice(adjustedGap)
      }
    })

    return formatedCardNumber
  }

  const numbersReals = cardNumber.replace(/\s/g, '')
  const formattedNumbers = numbersReals.slice(0, 16).padEnd(16, '0')
  return formattedNumbers.replace(/(\d{4})/g, '$1 ')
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

export default function CreditCard ({
  info,
  cardName,
  cardNumber,
  expiryDate,
  cvv,
  rotateCard,
}) {
  const formatedCardNumber = formatterCardNumber(
    cardNumber,
    info?.lenghts,
    info?.gaps
  )

  return (
    <div className='w-[264px] h-[168px] perspective m-auto'>
      <div
        className={cn(
          'w-full h-full relative card-inner',
          rotateCard && 'rotate-y-180'
        )}
      >
        <div
          className={cn(
            'front  w-full fill-current h-full absolute top-0 left-0 px-5 py-6 rounded-2xl overflow-hidden transition-all duration-300',
            info?.brand ? 'bg-primary-ultra' : 'bg-subtitle'
          )}
        >
          <div className='flex items-center justify-between'>
            <Icons.ChipLight />
            {brands[info?.brand]?.brand}
          </div>
          <div className='flex items-center justify-between mt-10'>
            <p className=' text-opacity-70 text-xs font-normal tracking-[3.60px] text-[#FFFFFFB2]'>
              {formatedCardNumber}
            </p>
          </div>
          <div className='flex items-center justify-between pt-[25px]'>
            <p className='text-opacity-70 text-[10px] max-w-[163px] font-normal uppercase overflow-hidden whitespace-nowrap text-overflow-ellipsis tracking-[3px] text-[#FFFFFFB2]'>
              {cardName || 'Nome do titular'}
            </p>
            <p className=' text-opacity-70 text-[10px] font-normal tracking-[3px] text-[#FFFFFFB2]'>
              {expiryDate || '00 / 00'}
            </p>
          </div>
        </div>
        <div
          className={cn(
            'back rotate-y-180 w-full h-full rounded-2xl overflow-hidden transition-all duration-300',
            info?.brand ? 'bg-[#1B0570]' : 'bg-[#717984]'
          )}
        >
          <div
            className={cn(
              ' text-white text-[10px] tracking-[3px] max-w-[232px] rounded-r-lg h-[38px] mt-[87px] flex justify-end items-center pr-[14px] transition-all duration-300',
              info?.brand ? 'bg-primary-ultra' : 'bg-[#61666D]'
            )}
          >
            {cvv || '000'}
          </div>
        </div>
      </div>
    </div>
  )
}
