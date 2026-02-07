export const formatNumber = (number) => {
  if (number) {
    return (number / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  }
}
