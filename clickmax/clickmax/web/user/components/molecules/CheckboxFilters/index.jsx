'use client'

import { cn } from '@/utils/classnames'
import { leadsDrawerFiltersActions } from '@/store/ducks/leadsDrawerFilters'
import { Checkbox } from '@/components/atoms'

export default function CheckboxFilters ({ content, type, filters }) {
  const labelClass = 'text-sm font-medium text-black-base leading-[150%] max-w-[190px] truncate'
  const checkedValue = (content, filter) => { return filters?.[filter]?.includes(content.id.toString()) }
  function onCheckedChangeAction (content, type) {
    return (value) => {
      if (value) {
        leadsDrawerFiltersActions.set(type, content.id.toString())
        leadsDrawerFiltersActions.setSelected({ name: content.name.toString(), id: content.id.toString(), type })
        return
      }
      leadsDrawerFiltersActions.remove(type, content.id.toString())
      leadsDrawerFiltersActions.removeSelectedItem({ id: content.id.toString(), type })
    }
  }

  return (
    <div className='w-full flex gap-4 items-center'>
      <Checkbox
      containerClass='gap-4'
      label={<p className={cn(labelClass)}>{content.name}</p>}
      checked={checkedValue(content, type)}
      onCheckedChange={onCheckedChangeAction(content, type)}
      />
    </div>
  )
}
