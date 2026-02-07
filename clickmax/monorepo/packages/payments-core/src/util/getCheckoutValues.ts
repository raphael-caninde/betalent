type OfferPrices = {
  id: string
  originalPrice: number
  newPrice: number | null
}

export const getCheckoutValues = (offer: OfferPrices, orderBumps: OfferPrices[] = []) => {
  const offers = [offer, ...orderBumps]

  const subtotal = offers.reduce((acc, _offer) => {
    return acc + _offer.originalPrice
  }, 0)

  const discount = offers.reduce((acc, _offer) => {
    return acc + (_offer.newPrice ? _offer.originalPrice - _offer.newPrice : 0)
  }, 0)

  const total = subtotal - discount

  const formatCurrency = (value: number): string => {
    return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  return {
    subtotal: formatCurrency(subtotal / 100),
    discount: formatCurrency(discount / 100),
    total: formatCurrency(total / 100),
  }
}
