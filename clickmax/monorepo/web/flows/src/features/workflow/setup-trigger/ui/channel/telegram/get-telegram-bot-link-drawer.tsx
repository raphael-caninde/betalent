import NiceModal from '@ebay/nice-modal-react'
import { useEffect } from 'react'
import { getTelegramBotById } from '@/entities/telegram-bot/model/telegram-bot-helpers'
import { useGetTelegramBotsQuery } from '@/entities/telegram-bot/model/use-get-telegram-bots-query'
import { useGetTelegramStartChatLinkQuery } from '@/entities/telegram-bot/model/use-get-telegram-start-chat-link-query'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import type { BaseStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import { openConnectTelegramBotDrawer } from '@/features/workflow/drawers/lib/open-workflow-drawers'
import { NextStepButton } from '@/features/workflow/next-step-button/ui'
import { copyToClipboard } from '@/shared/lib/copy-to-clipboard'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { Copy, Edit } from '@/shared/ui/icons'
import { Sheet, SheetContent, SheetTitle } from '@/shared/ui/sheet'

export interface GetTelegramBotLinkDrawerProps extends BaseStepDrawer {
  botId: string
}

export const GetTelegramBotLinkDrawer = NiceModal.create(
  ({ stepId, botId }: GetTelegramBotLinkDrawerProps) => {
    const { visible, closeAllDialogs, close, closeDialogById } = useSheet()
    const { data: telegramBots } = useGetTelegramBotsQuery()
    const bot = getTelegramBotById(botId, telegramBots)
    const { data: chatLink } = useGetTelegramStartChatLinkQuery(botId ?? '')
    const { updateTriggerStep, getStepById } = useWorkflowStep()
    const step = getStepById(stepId)

    useEffect(() => {
      if (!chatLink || !bot) return
      updateTriggerStep(stepId, {
        input: { type: 'telegram' },
        triggerEvent: 'hermes.telegram.chat.start.v1',
        triggerEventMatch: { telegramBotId: bot.id },
      })
    }, [chatLink, bot])

    function handleEditTelegramBot() {
      void openConnectTelegramBotDrawer({ stepId, currentBotId: bot?.id })
      void closeDialogById('SelectTelegramTriggerDrawer')
      close()
    }

    const { t } = useLocalTranslation('workflowFeatures.setupTrigger.channel.telegram.linkDrawer')

    return (
      <Sheet open={visible} onOpenChange={closeAllDialogs}>
        <SheetContent>
          <SheetTitle className="mb-12 flex justify-between">
            {t('title')} <Edit />
          </SheetTitle>
          <p className="mb-6 font-semibold text-gray-900 text-sm">{t('subtitle')}</p>
          <button
            className="flex w-full items-center justify-between rounded-lg bg-gray-base px-4 py-9 font-medium text-[13px] text-gray-900 tracking-tighter"
            onClick={() => {
              copyToClipboard(chatLink)
            }}
            type="button"
          >
            {chatLink} <Copy className="[&_path]:stroke-gray-900" />
          </button>

          <button
            type="button"
            className="mt-8 max-w-max font-semibold text-[13px] text-primary-800"
            onClick={handleEditTelegramBot}
          >
            {t('editBotButton')}
          </button>
          <NextStepButton stepId={step?.id || ''} />
        </SheetContent>
      </Sheet>
    )
  },
)
