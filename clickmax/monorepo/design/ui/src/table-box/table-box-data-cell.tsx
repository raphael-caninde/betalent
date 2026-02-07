import type { ComponentProps, JSX } from 'react'
import { cn } from '../cn'
import { PrimitiveTable } from '../primitive-table'

export function TableBoxDataCell(
  props: ComponentProps<(typeof PrimitiveTable)['DataCell']>,
): JSX.Element {
  return (
    <PrimitiveTable.DataCell
      {...props}
      className={cn(
        'px-2 py-[26px] font-medium text-gray-700 text-sm',
        {
          'rounded-l-lg': props.index === 0,
          'rounded-r-lg pr-3': props.lastIndex,
        },
        props.className,
      )}
      align={props.index !== 0 ? 'center' : undefined}
    />
  )
}
