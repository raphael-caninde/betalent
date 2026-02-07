function normalize(string: string) {
  return string.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

export function searchIntoString(search: string, stringToSearch: string) {
  const normalizedSearch = normalize(search)
  const normalizedStringToSearch = normalize(stringToSearch)

  const regex = new RegExp(normalizedSearch.toLowerCase(), 'i')

  return regex.test(normalizedStringToSearch)
}
