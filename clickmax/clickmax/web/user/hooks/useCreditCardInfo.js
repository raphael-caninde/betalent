'use client'

import { useState } from 'react'

export default function useCreditCardInfo () {
  const [cardInfo, setCardInfo] = useState([])

  async function getCardInfo (numberCard) {
    if (numberCard && numberCard.trim().length > 3) {
      const response = await fetch(
        `https://api.pagar.me/bin/v1/${numberCard.replace(/\s/g, '')}`,
        {
          method: 'GET',
          headers: {
            accept: 'application/json',
            'content-type': 'application/json',
          },
        },
      )
      const data = await response.json()
      return setCardInfo(data)
    }

    setCardInfo([])
  }

  return {
    cardInfo,
    getCardInfo,
  }
}
