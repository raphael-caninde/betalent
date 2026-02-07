import { useState } from 'react'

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

export default function useCreditCardInfo() {
  const [cardInfo, setCardInfo] = useState<CardBrandInfo | undefined>()

  async function getCardInfo(numberCard: string) {
    if (numberCard && numberCard.trim().length > 3) {
      const response = await fetch(`https://api.pagar.me/bin/v1/${numberCard.replace(/\s/g, '')}`, {
        method: 'GET',
        headers: {
          accept: 'application/json',
          'content-type': 'application/json',
        },
      })
      const data = await response.json()
      return setCardInfo(data)
    }

    setCardInfo(undefined)
  }

  return {
    cardInfo,
    getCardInfo,
  }
}
