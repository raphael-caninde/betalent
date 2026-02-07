export function calculateDiscount (initialValue, discountPercentage) {
  const discount = initialValue * (discountPercentage / 100)

  const rawNewValue = initialValue - discount

  const newValue = Math.max(0, rawNewValue)

  return newValue
}
