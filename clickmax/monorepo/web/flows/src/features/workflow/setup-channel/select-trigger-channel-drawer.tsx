import type {
  TriggerChannelTelegramInputType,
  TriggerChannelWhatsappInputType,
} from '@clickmax/flows-sdk'
import { Badge } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import { useFlowDefaultDataValues } from '@/entities/workflow/model/meta-workflow'
import type { BaseStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import {
  openConnectTelegramBotDrawer,
  openConnectWhatsappInstancesDrawer,
  openSelectTelegramTriggerDrawer,
  openSelectWhatsappTriggerDrawer,
} from '@/features/workflow/drawers/lib/open-workflow-drawers'
import { cn } from '@/shared/lib/classnames'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { ArrowRight, Instagram, Telegram, Whatsapp } from '@/shared/ui/icons'
import { Sheet, SheetBackButton, SheetContent, SheetTitle } from '@/shared/ui/sheet'

interface CardProps {
  icon: React.ReactNode
  title: string
  onClick?: () => void
}

export type TriggerChannelInputType =
  | TriggerChannelTelegramInputType
  | TriggerChannelWhatsappInputType

function Card({ icon, title, onClick }: CardProps) {
  const { t } = useTranslation()
  return (
    <li
      className={cn(
        'flex items-center justify-between border-gray-300 border-b py-8',
        onClick ? 'cursor-pointer' : 'pointer-events-none',
      )}
      onClick={onClick}
      onKeyDown={onClick}
    >
      <span
        className={cn('flex items-center gap-4', {
          'opacity-30': !onClick,
        })}
      >
        {icon}
        <span className="font-semibold text-sm">{title}</span>
      </span>
      {onClick ? <ArrowRight /> : <Badge colorScheme="gray">{t('common.commingSoon')}</Badge>}
    </li>
  )
}

export interface SelectTriggerChannelDrawerProps extends BaseStepDrawer {
  onResolveFunc?: (value: unknown, type: TriggerChannelInputType) => unknown
}

export const SelectTriggerChannelDrawer = NiceModal.create(
  ({ stepId, onResolveFunc }: SelectTriggerChannelDrawerProps) => {
    const { t } = useLocalTranslation('workflowFeatures.setupTrigger.channel')
    const { visible, close, resolve, closeAllDialogs } = useSheet()
    const { telegramBotId, whatsappInstanceId } = useFlowDefaultDataValues()

    function handleSelectTelegram() {
      if (!telegramBotId)
        return void openConnectTelegramBotDrawer({
          stepId,
          resolve,
          onResolveFunc,
        })

      if (onResolveFunc) {
        resolve(onResolveFunc(telegramBotId, 'telegram'))
        close()
      } else {
        void openSelectTelegramTriggerDrawer({ stepId, botId: telegramBotId })
      }
    }

    function handleSelectWhatsapp() {
      if (!whatsappInstanceId)
        return void openConnectWhatsappInstancesDrawer({
          stepId,
          resolve,
          onResolveFunc,
        })

      if (onResolveFunc) {
        resolve(onResolveFunc(whatsappInstanceId, 'whatsapp'))
        close()
      } else {
        void openSelectWhatsappTriggerDrawer({
          stepId,
          instanceId: whatsappInstanceId,
        })
      }
    }

    return (
      <Sheet open={visible} onOpenChange={closeAllDialogs}>
        <SheetContent>
          <SheetBackButton onClick={close} />
          <SheetTitle>{t('title')}</SheetTitle>
          <ul className="mt-4">
            <Card icon={<Telegram />} title="Telegram" onClick={handleSelectTelegram} />
            <Card icon={<Whatsapp />} title="WhatsApp" onClick={handleSelectWhatsapp} />
            <Card icon={<Instagram />} title="Instagram" />
          </ul>
        </SheetContent>
      </Sheet>
    )
  },
)
