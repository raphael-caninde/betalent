export function formatCardNumber(cardLenght?: number[], gaps?: number[]): string {
  if (cardLenght && gaps) {
    const baseCardLenght = cardLenght[cardLenght.length - 1]
    if (baseCardLenght !== undefined) {
      let cardNumber = '#'.repeat(baseCardLenght)
      gaps.forEach((gap, index) => {
        const adjustedGap = gap + index
        if (adjustedGap < cardNumber.length) {
          cardNumber = `${cardNumber.slice(0, adjustedGap)} ${cardNumber.slice(adjustedGap)}`
        }
      })
      return cardNumber
    }
  }
  return ''
}
