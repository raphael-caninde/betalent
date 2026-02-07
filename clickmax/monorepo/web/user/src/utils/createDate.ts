export const createDate = (date: string) => {
  const dateParts = date?.split('/')

  if (dateParts[2] && dateParts[1] && dateParts[0]) {
    const dateObject = new Date(+dateParts[2], +dateParts[1] - 1, +dateParts[0])
    return dateObject
  }
  return
}
