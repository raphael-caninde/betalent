import type { GetOfferCheckout2xxConfigs } from '@clickmax/payments-sdk'
import type { ReactNode } from 'react'
import { createContext, useState } from 'react'
import { defaultConfigs } from '@/shared/lib/constants/configs-default'

export const ConfigsContext = createContext<{
  configs: GetOfferCheckout2xxConfigs
  setConfigs: (Configs: GetOfferCheckout2xxConfigs) => void
}>({
  configs: defaultConfigs,
  setConfigs: () => {},
})

interface ConfigsProviderProps {
  children: ReactNode
  initialConfigs?: GetOfferCheckout2xxConfigs
}

export const ConfigsProvider = ({ children, initialConfigs }: ConfigsProviderProps) => {
  const [configs, setConfigs] = useState<GetOfferCheckout2xxConfigs>(
    initialConfigs || defaultConfigs,
  )

  return (
    <ConfigsContext.Provider value={{ configs, setConfigs }}>{children}</ConfigsContext.Provider>
  )
}
