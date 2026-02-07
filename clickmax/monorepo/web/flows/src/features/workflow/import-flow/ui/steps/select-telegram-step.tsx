import type { SafeTelegramBotSchema } from '@clickmax/hermes-sdk'
import { InputField } from '@clickmax/ui'
import { useState } from 'react'
import { useRegisterTelegramBotMutation } from '@/entities/telegram-bot/model/use-register-telegram-bot-mutation'
import { SelectTelegram } from '@/entities/telegram-bot/ui/select-telegram'
import type { ImportStepProps } from '@/features/workflow/import-flow/model/import-steps-helpers'
import { useImportFlowStepData } from '@/features/workflow/import-flow/model/use-import-flow-step-data'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { MessageSenderCard } from '@/shared/ui/message-sender-card'
import { appToast } from '@/shared/ui/toast'

export function SelectTelegramStep(props: ImportStepProps<'telegram'>) {
  const {
    importStep,
    setData,
    updateWorkflow,
    workflowActions: { updateSendMessageStep, updateSequenceSender, updateTriggerStep },
  } = useImportFlowStepData(props)

  const { mutateAsync: registerTelegramBot, isPending } = useRegisterTelegramBotMutation()

  const [isEditing, setIsEditing] = useState(false)
  const [selectedBotId, setSelectedBotId] = useState('')
  const [token, setToken] = useState('')

  function handleSelectTelegram(value: 'new' | SafeTelegramBotSchema) {
    if (value === 'new') return setSelectedBotId('new')

    setSelectedBotId(value.id)
    setIsEditing(false)
    setData({ botId: value.id, botUsername: value.username })
    updateWorkflow((step) => {
      const { id, type } = step

      switch (type) {
        case 'sequence':
          return updateSequenceSender(id, value.id)
        case 'send_message':
          return updateSendMessageStep(id, {
            input: { telegramBotId: value.id },
          })
        case 'trigger':
          return updateTriggerStep(id, {
            triggerEventMatch: { telegramBotId: value.id },
          })
      }
    })
  }

  const { t } = useLocalTranslation('workflowFeatures.importFlow.telegram')
  const { t: tTelegram } = useLocalTranslation('entities.telegram')

  async function handleConnectBot() {
    try {
      if (isPending) return

      const bot = await registerTelegramBot({ apiToken: token })

      handleSelectTelegram(bot)
    } catch {
      appToast.error({
        title: t('errorTitle'),
        description: t('errorDescription'),
      })
    }
  }

  return (
    <div className="flex h-full w-full flex-col space-y-8">
      <p className="font-semibold text-[18px] text-gray-900 tracking-tight">{t('title')}</p>

      <div className="flex h-full flex-col items-start gap-4">
        {isEditing || !importStep.data.botId ? (
          <div className="flex h-full flex-col items-start gap-4">
            <h2 className="font-semibold text-[#565c61]">{tTelegram('label')}</h2>
            <SelectTelegram onValueChange={handleSelectTelegram} />

            {selectedBotId === 'new' ? (
              <div>
                <h2 className="font-semibold text-[#565c61]">{t('tokenLabel')}</h2>
                <InputField
                  placeholder={t('tokenPlaceholder')}
                  value={token}
                  disabled={isPending}
                  onChange={(e) => setToken(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && void handleConnectBot()}
                />
              </div>
            ) : (
              <p className="font-medium text-gray-600 text-xs">
                {t('description')} <span className="font-semibold">{t('link')}</span>
              </p>
            )}
          </div>
        ) : (
          <MessageSenderCard onEdit={() => setIsEditing(true)} type="telegram">
            {importStep.data.botUsername}
          </MessageSenderCard>
        )}
      </div>
    </div>
  )
}
