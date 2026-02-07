export const countTemplates = (value, templates) => {
  return templates.filter((template) => {
    if (value === 'Todos') {
      return template.type !== 'blank' && template.template
    }

    if (value === 'Minhas Páginas') {
      return !template.template && template.type !== 'blank'
    }

    return template.type === value && template.template
  }).length
}

export const countTemplatesV2 = (templates, filterName, filterContext = null) => {
  if (!filterName) return templates.length

  const filterContextMap = {
    type: template => template.type.toLowerCase() === filterName.toLowerCase(),
    category: template => (template.category || 'basic').toLowerCase() === filterName.toLowerCase(),
    tags: template => template.tags?.some(tag => tag.toLowerCase() === filterName.toLowerCase()),
  }

  const matchedTemplates = filterContextMap[filterContext]
    ? templates.filter(filterContextMap[filterContext])
    : templates.filter(template =>
      filterContextMap.type(template) || filterContextMap.category(template) || filterContextMap.tags(template)
    )

  return matchedTemplates.length
}
