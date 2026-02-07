export const extractInitials = (text) => {
  const result = text.replace(/[^\w\d]+/g, '')
  return result.substring(0, 3).toUpperCase()
}
