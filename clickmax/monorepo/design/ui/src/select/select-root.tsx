import type { UseSelectProps, UseSelectReturnValue } from 'downshift'
import { useSelect } from 'downshift'
import type { JSX, ReactNode } from 'react'
import { createContext } from 'react'

interface Item {
  id: string | number
  value: string
}

export const SelectContext = createContext<(UseSelectReturnValue<Item> & { items: Item[] }) | null>(
  null,
)

export interface SelectRootProps extends UseSelectProps<Item> {
  children: ReactNode
}

export function SelectRoot({ children, ...props }: SelectRootProps): JSX.Element {
  const value = useSelect(props)

  return (
    <SelectContext.Provider
      value={{
        ...value,
        items: props.items,
      }}
    >
      {children}
    </SelectContext.Provider>
  )
}
