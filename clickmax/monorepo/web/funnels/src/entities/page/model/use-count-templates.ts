import type { Page } from '@/entities/page/model/page-contracts'

type FilterContextType = 'type' | 'category' | 'tags'

export const countTemplates = (
  templates: Page[],
  filterName?: string,
  filterContext?: FilterContextType,
) => {
  if (!filterName) return templates.length

  const filterContextMap = {
    type: (template: Page) => template.type.toLowerCase() === filterName.toLowerCase(),
    category: (template: Page) =>
      (template.category || 'basic').toLowerCase() === filterName.toLowerCase(),
    tags: (template: Page) =>
      template.tags?.some((tag) => tag?.toLowerCase() === filterName.toLowerCase()),
  }

  const selectedFilter = filterContext && filterContextMap[filterContext]

  const matchedTemplates = selectedFilter
    ? templates.filter(selectedFilter)
    : templates.filter(
        (template) =>
          filterContextMap.type(template) ||
          filterContextMap.category(template) ||
          filterContextMap.tags(template),
      )

  return matchedTemplates.length
}
