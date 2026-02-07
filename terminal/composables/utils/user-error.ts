export const extractErrorMessage = (error: any): string => {
  const rawMessage = error?.message || ''
  const messageParts = rawMessage.split(':')
  return messageParts[messageParts.length - 1].trim() || 'Erro desconhecido'
}
