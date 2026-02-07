export const formatNumber = (language: string, num: number, options?: Intl.NumberFormatOptions) => {
  return Intl.NumberFormat(language.includes('pt') ? 'pt-BR' : 'en-US', {
    style: 'decimal',
    ...options,
  }).format(num)
}
