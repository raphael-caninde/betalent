import type { ComponentProps, JSX } from 'react'
import { cn } from '../cn'
import { PrimitiveTable } from '../primitive-table'

export function TableBoxHeaderCell(
  props: ComponentProps<(typeof PrimitiveTable)['HeaderCell']>,
): JSX.Element {
  return (
    <PrimitiveTable.HeaderCell
      className={cn('cm-box-body-text pb-[35px] text-start', {
        'pl-2': props.index === 0,
        'text-center': props.index !== 0,
        'pr-3': props.lastIndex,
      })}
      {...props}
    />
  )
}
