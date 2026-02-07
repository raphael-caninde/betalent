export function formatPriceInCents (valueInCents) {
  const valueInReal = valueInCents / 100

  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(valueInReal)
}
