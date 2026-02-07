interface Template {
  type: string
  template?: boolean
  category?: string
  tags?: string[]
}

export const countTemplates = (value: string, templates: Template[]): number => {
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

export const countTemplatesV2 = (
  templates: Template[],
  filterName?: string,
  filterContext: 'type' | 'category' | 'tags' | null = null,
): number => {
  if (!filterName) return templates.length

  const filterContextMap = {
    type: (template: Template) => template.type.toLowerCase() === filterName.toLowerCase(),
    category: (template: Template) =>
      (template.category || 'basic').toLowerCase() === filterName.toLowerCase(),
    tags: (template: Template) =>
      template.tags?.some((tag) => tag.toLowerCase() === filterName.toLowerCase()),
  }

  const matchedTemplates =
    filterContext && filterContextMap[filterContext]
      ? templates.filter(filterContextMap[filterContext])
      : templates.filter(
          (template) =>
            filterContextMap.type(template) ||
            filterContextMap.category(template) ||
            filterContextMap.tags(template),
        )

  return matchedTemplates.length
}
