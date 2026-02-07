export function calculateDiscountPercentage (initialValue, finalValue) {
  const discount = initialValue - finalValue

  const discountPercentage = (discount / initialValue) * 100

  return discountPercentage
}
