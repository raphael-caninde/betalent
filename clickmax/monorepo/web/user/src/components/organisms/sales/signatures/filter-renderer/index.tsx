import { useSubscriptionFilterRenderer } from '@/hook/use-subscription-filters-renderer'
import type { FilterContext, SubscriptionFilterKey } from '@/store/ducks/subscription-filters'

interface FilterRendererProps {
  filterName: SubscriptionFilterKey
  filterContext: FilterContext
  showLabel?: boolean
}

export function FilterRenderer({ filterName, filterContext, showLabel }: FilterRendererProps) {
  return useSubscriptionFilterRenderer({ filterName, filterContext, showLabel })
}
