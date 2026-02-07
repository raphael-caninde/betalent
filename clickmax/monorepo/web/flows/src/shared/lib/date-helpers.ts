import dayjs from 'dayjs'

export function getDate(date?: string) {
  return dayjs(date).format('YYYY-MM-DD')
}

export function getTime(date?: string) {
  return dayjs(date).format('HH:mm')
}

export function updateDate(current: string, newDate: string) {
  const [_, currentTime] = current.split('T')
  return `${newDate}T${currentTime}`
}

export function updateTime(current: string, newTimeDate: string) {
  const [currentDate, _] = current.split('T')
  const [__, newTime] = newTimeDate.split('T')
  return `${currentDate}T${newTime}`
}
