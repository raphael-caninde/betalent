import type { GetProducts2xxDataItem } from '@clickmax/admin-sdk'
/* eslint-disable boundaries/element-types */
import type { ReactNode } from 'react'
import { createContext, useContext, useState } from 'react'
import { useModeration } from '@/entities/workflow/moderation-workflow'
import { openProductDetailDrawer } from '@/features/lib/open-workflow-drawers'

interface ModerationContextProps {
  step: string
  changeStep: (step: string) => void
  openDrawerModerationProduct: (id: string, productsList: GetProducts2xxDataItem[]) => void
}

const ModerationContext = createContext<ModerationContextProps>({} as ModerationContextProps)

export const ModerationProvider = ({ children }: { children: ReactNode }) => {
  const [step, setStep] = useState<string>('')

  const { actions } = useModeration()

  const changeStep = (newStep: string) => {
    setStep(newStep)
  }

  const openDrawerModerationProduct = (id: string, productsList: GetProducts2xxDataItem[]) => {
    actions.addNextModerationProducts(productsList, id)
    void openProductDetailDrawer({
      id,
    })
  }

  return (
    <ModerationContext.Provider value={{ step, changeStep, openDrawerModerationProduct }}>
      {children}
    </ModerationContext.Provider>
  )
}

export const useModerationProduct = () => {
  const context = useContext(ModerationContext)
  if (context === undefined) {
    throw new Error('useChannel must be used within a ChannelProvider')
  }
  return context
}
