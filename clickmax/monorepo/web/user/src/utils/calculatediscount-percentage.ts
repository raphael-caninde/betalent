export function calculateDiscountPercentage(initialValue: number, finalValue: number) {
  const discount = initialValue - finalValue

  const discountPercentage = (discount / initialValue) * 100

  return discountPercentage
}
