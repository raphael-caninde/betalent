export const cleanString = (md: string): string => {
  const cleanString = md
    .replace(/(?:[_*#]|\[.*?\]\(.*?\))/g, '')
    .replace(/<[^>]*>/g, '')
    .trim()

  return cleanString
}
