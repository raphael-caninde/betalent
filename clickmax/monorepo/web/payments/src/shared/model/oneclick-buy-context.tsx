import type { GetOfferCheckout2xxOneClickBuy } from '@clickmax/payments-sdk'
import type { ReactNode } from 'react'
import { createContext, useState } from 'react'

export const OneClickBuyContext = createContext<{
  isOneClickBuy: boolean
  isOneClickBuyPayments: boolean
  isOneClickBuyPersonalData: boolean
  setIsOneClickBuy: (isOneClickBuy: boolean) => void
  setIsOneClickBuyPayments: (value: boolean) => void
  setIsOneClickBuyPersonalData: (value: boolean) => void
}>({
  isOneClickBuy: false,
  isOneClickBuyPayments: false,
  isOneClickBuyPersonalData: false,
  setIsOneClickBuy: () => {},
  setIsOneClickBuyPayments: () => {},
  setIsOneClickBuyPersonalData: () => {},
})

interface ConfigsProviderProps {
  children: ReactNode
  isOneClickBuyInitial?: GetOfferCheckout2xxOneClickBuy
}

export const OneClickBuyProvider = ({ children, isOneClickBuyInitial }: ConfigsProviderProps) => {
  const [isOneClickBuy, setIsOneClickBuy] = useState<boolean>(!!isOneClickBuyInitial || false)
  const [isOneClickBuyPersonalData, setIsOneClickBuyPersonalDataOriginal] = useState<boolean>(
    !!isOneClickBuyInitial || false,
  )

  const [isOneClickBuyPayments, setIsOneClickBuyPayments] = useState<boolean>(
    !!isOneClickBuyInitial?.card?.lastDigits || false,
  )

  function setIsOneClickBuyPersonalData(value: boolean) {
    setIsOneClickBuyPersonalDataOriginal(value)
    setIsOneClickBuyPayments(value)
  }

  return (
    <OneClickBuyContext.Provider
      value={{
        isOneClickBuy,
        isOneClickBuyPayments,
        isOneClickBuyPersonalData,
        setIsOneClickBuy,
        setIsOneClickBuyPayments,
        setIsOneClickBuyPersonalData,
      }}
    >
      {children}
    </OneClickBuyContext.Provider>
  )
}
