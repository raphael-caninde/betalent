import { DateFormatter } from '@internationalized/date'

export const formatterDate = new DateFormatter('pt-BR', {
  dateStyle: 'short',
})

export const toBrDateTime = (isoDateString: string | null): string => {
  if (!isoDateString || !/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(isoDateString)) {
    return ''
  }
  const date = new Date(isoDateString)
  return date.toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'America/Sao_Paulo', 
  })
}
