import NiceModal from '@ebay/nice-modal-react'
import { getTelegramBotById } from '@/entities/telegram-bot/model/telegram-bot-helpers'
import { useGetTelegramBotsQuery } from '@/entities/telegram-bot/model/use-get-telegram-bots-query'
import { useFlowDefaultData } from '@/entities/workflow/model/meta-workflow'
import type { BaseStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import {
  openConnectTelegramBotDrawer,
  openGetTelegramBotLinkDrawer,
} from '@/features/workflow/drawers/lib/open-workflow-drawers'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { LinkIcon, Telegram } from '@/shared/ui/icons'
import { Sheet, SheetBackButton, SheetContent, SheetTitle } from '@/shared/ui/sheet'

export interface SelectTelegramTriggerDrawerProps extends BaseStepDrawer {
  botId: string
}

interface CardProps {
  icon: React.ReactNode
  description: string
  onClick: () => void
}

function Card({ icon, description, onClick }: CardProps) {
  return (
    <li
      className="flex max-w-[200px] cursor-pointer flex-col gap-10 rounded-2xl bg-gray-base p-3.5"
      onClick={onClick}
      onKeyDown={onClick}
    >
      {icon}
      <p className="mt-auto font-medium text-black-base text-sm tracking-tighter">{description}</p>
    </li>
  )
}

export const SelectTelegramTriggerDrawer = NiceModal.create(
  ({ stepId, botId }: SelectTelegramTriggerDrawerProps) => {
    const { data: telegramBots } = useGetTelegramBotsQuery()
    const { close, visible, closeAllDialogs, closeDialogById } = useSheet()
    const bot = getTelegramBotById(botId, telegramBots)
    const { lock } = useFlowDefaultData('telegramBotId')

    function handleEditTelegramBot() {
      close()
      void openConnectTelegramBotDrawer({ stepId, currentBotId: bot?.id })
    }

    const { t } = useLocalTranslation(
      'workflowFeatures.setupTrigger.channel.telegram.selectTriggerDrawer',
    )

    return (
      <Sheet open={visible} onOpenChange={closeAllDialogs}>
        <SheetContent>
          <SheetBackButton onClick={close} />
          <SheetTitle>Telegram</SheetTitle>

          <div className="mt-8 flex items-center justify-between rounded-lg border border-gray-100 px-5 py-5">
            <div className="flex items-center gap-4 font-medium text-[13px] text-black-base tracking-tighter">
              <Telegram />
              <div className="flex flex-col gap-1">
                <p>Telegram</p>
                <p>{bot?.username}</p>
              </div>
            </div>
            <button
              type="button"
              className="font-semibold text-[13px] text-primary-800"
              onClick={handleEditTelegramBot}
            >
              {t('edit')}
            </button>
          </div>

          <SheetTitle className="my-12">{t('title')}</SheetTitle>

          <ul>
            <Card
              icon={<LinkIcon />}
              description={t('clickLinkTrigger')}
              onClick={() => {
                lock(bot?.id)
                void closeDialogById('SelectTriggerChannelDrawer')
                void closeDialogById('ConnectTelegramBotDrawer')
                void openGetTelegramBotLinkDrawer({
                  botId: bot?.id || '',
                  stepId,
                })
              }}
            />
          </ul>
        </SheetContent>
      </Sheet>
    )
  },
)
