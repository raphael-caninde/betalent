export const formatDate = (originalDate) => {
  const value = originalDate.substring(0, 2) + '/' + originalDate.substring(2, 4) + '/' + originalDate.substring(4)
  return value
}
