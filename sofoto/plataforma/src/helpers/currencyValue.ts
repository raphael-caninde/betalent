export const currencyConvert = (value: number | string) => {
  if(!value) return 'R$ 0,00'
	const number = typeof value === 'string' ? parseFloat(value) : value
	return number.toLocaleString('pt-BR', {
		style: 'currency',
		currency: 'BRL',
	})
}
