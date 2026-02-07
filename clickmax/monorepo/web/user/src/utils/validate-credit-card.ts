interface CardLengths {
  includes: (length: number) => boolean
}

export function validateCreditCard(creditCard: string, cardLengths?: CardLengths): boolean {
  if (!creditCard) return true

  const creditCardWhitoutSpaces = creditCard.replace(/\s/g, '')

  if (!cardLengths) return creditCardWhitoutSpaces.length !== 16

  return !cardLengths.includes(creditCardWhitoutSpaces.length)
}
