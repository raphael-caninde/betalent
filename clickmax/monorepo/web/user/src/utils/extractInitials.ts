export const extractInitials = (text: string): string => {
  const result = text.replace(/[^\w\d]+/g, '')
  return result.substring(0, 3).toUpperCase()
}
