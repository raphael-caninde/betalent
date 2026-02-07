import Checkbox from '@/components/atoms/checkbox'
import { cn } from '@/shared/lib/classnames'
import type { Filters } from '@/store/ducks/leads-drawer-filters'
import { leadsDrawerFiltersActions } from '@/store/ducks/leads-drawer-filters'

interface CheckboxFiltersProps {
  content: { id: string; name: string }
  type: keyof Filters
  filters: { [key: string]: any }
}

export default function CheckboxFilters({ content, type, filters }: CheckboxFiltersProps) {
  const labelClass = 'text-sm font-medium text-black-base leading-[150%] max-w-[190px] truncate'
  const checkedValue = (content: { id: string; name: string }, filter: string): boolean => {
    return filters?.[filter]?.includes(content.id.toString()) || false
  }
  interface Content {
    id: string
    name: string
  }

  const onCheckedChangeAction = (content: Content, type: keyof Filters) => {
    return (checked: boolean | 'indeterminate'): void => {
      if (checked === 'indeterminate') return
      if (checked) {
        leadsDrawerFiltersActions.setFilter(type, content.id.toString())
        leadsDrawerFiltersActions.setSelected({
          name: content.name.toString(),
          id: content.id.toString(),
          type,
        })
        return
      }
      leadsDrawerFiltersActions.removeFilter(type, content.id.toString())
      leadsDrawerFiltersActions.removeSelectedItem({
        name: content?.name,
        id: content.id.toString(),
        type,
      })
    }
  }

  return (
    <div className="flex w-full items-center gap-4">
      <Checkbox
        containerClass="gap-4"
        label={<p className={cn(labelClass)}>{content.name}</p>}
        checked={checkedValue(content, type)}
        onCheckedChange={onCheckedChangeAction(content, type)}
      />
    </div>
  )
}
