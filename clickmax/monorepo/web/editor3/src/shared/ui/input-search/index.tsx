import React from 'react'
import { cn } from '@/shared/lib/classnames'
import { Loupe } from '../icons'
import { Input } from '../input'

interface InputSearchProps extends React.ComponentPropsWithoutRef<typeof Input> {
  containerClassName?: string
  loupeClassName?: string
  containerId?: string
  leftLoupe?: boolean
}

export const InputSearch = React.forwardRef<HTMLInputElement, InputSearchProps>(
  ({ containerClassName, containerId, leftLoupe = false, loupeClassName, ...inputProps }, ref) => {
    return (
      <div id={containerId} className={cn('relative w-full', containerClassName)}>
        <Input
          placeholder="Buscar"
          {...inputProps}
          ref={ref}
          className={cn('pr-10', inputProps?.className, {
            'py-[14px] pl-[68px]': leftLoupe,
          })}
        />

        <Loupe
          className={cn(
            'pointer-events-none absolute top-2 right-4 stroke-gray-900',
            { 'top-3 left-6 stroke-gray-500': leftLoupe },
            loupeClassName,
          )}
        />
      </div>
    )
  },
)

InputSearch.displayName = 'InputSearch'
