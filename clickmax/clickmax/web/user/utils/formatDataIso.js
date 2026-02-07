export function formatDataISO (dataISO) {
  const data = new Date(dataISO)
  return data.toLocaleDateString('pt-BR')
}
