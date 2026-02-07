import { nextTick } from 'vue'

export function customSort(
  orderByOption: string,
  classFilter: string,
  sort: {
    orderBy: string
    orderDirection: string
  }
) {
  ;(async () => {
    await nextTick()
    const headerElement = document.getElementsByClassName(classFilter)[0]
    const orderDirectionOption = headerElement.getAttribute('aria-sort') as string
    const orderDirectionOptionFormatted = orderDirectionOption === 'ascending' ? 'asc' : 'desc'
    if (sort.orderDirection === orderDirectionOptionFormatted && sort.orderBy === orderByOption)
      return ''
    sort.orderDirection = orderDirectionOptionFormatted
    sort.orderBy = orderByOption
  })()

  return ''
}
