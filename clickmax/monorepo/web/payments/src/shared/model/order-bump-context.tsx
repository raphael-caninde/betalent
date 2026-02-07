import type React from 'react'
import type { ReactNode } from 'react'
import { createContext, useState } from 'react'

export const OrderBumpContext = createContext<{
  orderBumpIds: string[]
  setOrderBumpIds: React.Dispatch<React.SetStateAction<string[]>>
}>({
  orderBumpIds: [],
  setOrderBumpIds: () => {},
})

interface OrderBumpProviderProps {
  children: ReactNode
  initialConfigs?: string[]
}

export const OrderBumpProvider = ({ children, initialConfigs }: OrderBumpProviderProps) => {
  const [orderBumpIds, setOrderBumpIds] = useState<string[]>(initialConfigs || [])

  return (
    <OrderBumpContext.Provider value={{ orderBumpIds, setOrderBumpIds }}>
      {children}
    </OrderBumpContext.Provider>
  )
}
