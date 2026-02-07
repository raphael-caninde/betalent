import { useMemo } from 'react'

interface Offer {
  newPrice?: number
  originalPrice?: number
}

export function usePriceRange(offers: Offer[] = []) {
  const range = useMemo(() => {
    const prices = offers
      .map((offer) => {
        const price =
          offer?.newPrice !== undefined && offer?.newPrice !== 0
            ? offer?.newPrice
            : offer?.originalPrice
        return Number(price)
      })
      .filter((price) => !Number.isNaN(price))

    const min = prices.length ? Math.min(...prices) / 100 : 0
    const max = prices.length ? Math.max(...prices) / 100 : 0

    return { min, max }
  }, [offers])

  return range
}
