export function formatDataISO(dataISO: string | undefined) {
  const data: Date = new Date(dataISO ?? '')
  return data.toLocaleDateString('pt-BR')
}
