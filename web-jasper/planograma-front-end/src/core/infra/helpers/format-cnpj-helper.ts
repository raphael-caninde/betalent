export function formatCNPJ(cnpj?: string): string {
  if (!cnpj) return '-'
  const cnpjNumerico = cnpj.replace(/\D/g, '')

  if (cnpjNumerico.length !== 14) return cnpj

  return cnpjNumerico.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5')
}
