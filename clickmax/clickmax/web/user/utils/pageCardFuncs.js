export function filterPageCards (templates, selectedTab) {
  return templates.filter(({ blank, type, template }) => {
    if (blank) {
      return true
    }

    if (selectedTab === 'Todos') {
      return template
    }

    if (selectedTab === 'Minhas Páginas') {
      return !template && !blank
    }

    return selectedTab === type && template
  })
}

export function pageCardNameSort (a, b) {
  const nameA = a.name ? a.name.toLowerCase() : ''
  const nameB = b.name ? b.name.toLowerCase() : ''

  if (nameA < nameB) {
    return -1
  }
  if (nameA > nameB) {
    return 1
  }
  return 0
}
