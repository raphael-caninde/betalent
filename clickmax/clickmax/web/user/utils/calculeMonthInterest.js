export function calculeMonthInterest (value, installment) {
  const interestRate = 0.02923

  if (installment === 1) {
    return value
  }

  return Math.floor(
    (value * interestRate * (1 + interestRate) ** installment) / ((1 + interestRate) ** installment - 1)
  )
}
