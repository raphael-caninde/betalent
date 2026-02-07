import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import type { BaseStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { PlusSquare, Thunder, UserCheck } from '@/shared/ui/icons'
import { Sheet, SheetContent, SheetTitle } from '@/shared/ui/sheet'
import {
  openSelectTriggerChannelDrawer,
  openSelectTriggerEventDrawer,
  openSelectTriggerListDrawer,
} from '../../drawers/lib/open-workflow-drawers'

interface CardProps {
  icon: React.ReactNode
  title: string
  description: string
  onClick: () => void
}

function Card({ icon, title, description, onClick }: CardProps) {
  return (
    <li
      className="flex cursor-pointer flex-col rounded-2xl bg-gray-base p-6"
      onClick={onClick}
      onKeyDown={onClick}
    >
      <div className="mb-10">{icon}</div>
      <h2 className="mb-4 font-semibold text-base text-black-base tracking-tighter">{title}</h2>
      <p className="font-medium text-gray-600 text-xs">{description}</p>
    </li>
  )
}

export const SelectTriggerTypeDrawer = NiceModal.create(({ stepId }: BaseStepDrawer) => {
  const { t } = useTranslation()
  const translations = t('workflowFeatures.setupTrigger.type')
  const { visible, close } = useSheet()

  return (
    <Sheet open={visible} onOpenChange={close}>
      <SheetContent>
        <SheetTitle>{translations.title}</SheetTitle>
        <ul className="mt-12 flex flex-col gap-4">
          <Card
            icon={<UserCheck />}
            title={translations.channel.title}
            description={translations.channel.description}
            onClick={() => void openSelectTriggerChannelDrawer({ stepId })}
          />
          <Card
            icon={<Thunder width={24} height={24} />}
            title={translations.event.title}
            description={translations.event.description}
            onClick={() => void openSelectTriggerEventDrawer({ stepId })}
          />
          <Card
            icon={<PlusSquare />}
            title={translations.list.title}
            description={translations.list.description}
            onClick={() => void openSelectTriggerListDrawer({ stepId })}
          />
        </ul>
      </SheetContent>
    </Sheet>
  )
})
