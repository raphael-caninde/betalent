export function validateCreditCard (creditCard, cardLengths) {
  if (!creditCard) return true

  const creditCardWhitoutSpaces = creditCard.replace(/\s/g, '')

  if (!cardLengths) return creditCardWhitoutSpaces.length !== 16

  return !cardLengths.includes(creditCardWhitoutSpaces.length)
}
