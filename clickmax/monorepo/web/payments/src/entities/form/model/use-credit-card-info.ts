import { useState } from 'react'
import type { CardInfoBrands } from '@/types/card-info'

export type CardInfoResponse = {
  brand: CardInfoBrands
  gaps: Array<number>
  lenghts: Array<number>
}

export default function useCreditCardInfo() {
  const [cardInfo, setCardInfo] = useState<CardInfoResponse | undefined>()

  async function getCardInfo(numberCard: string) {
    if (numberCard && numberCard.trim().length > 3) {
      const response = await fetch(`https://api.pagar.me/bin/v1/${numberCard.replace(/\s/g, '')}`, {
        method: 'GET',
        headers: {
          accept: 'application/json',
          'content-type': 'application/json',
        },
      })
      const data: CardInfoResponse = await response.json()
      return setCardInfo(data)
    }

    setCardInfo(undefined)
  }

  return {
    cardInfo,
    getCardInfo,
  }
}
