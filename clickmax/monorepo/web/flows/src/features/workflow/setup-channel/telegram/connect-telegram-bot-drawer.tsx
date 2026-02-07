import { Button, Skeleton } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useEffect, useState } from 'react'
import { useGetTelegramBotsQuery } from '@/entities/telegram-bot/model/use-get-telegram-bots-query'
import { useRegisterTelegramBotMutation } from '@/entities/telegram-bot/model/use-register-telegram-bot-mutation'
import { useFlowDefaultData } from '@/entities/workflow/model/meta-workflow'
import type { BaseStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { Input } from '@/shared/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { Sheet, SheetBackButton, SheetContent, SheetLabel, SheetTitle } from '@/shared/ui/sheet'
import {
  openConnectTelegramBotHelpModal,
  openSelectTelegramTriggerDrawer,
} from '../../drawers/lib/open-workflow-drawers'
import type { TriggerChannelInputType } from '../select-trigger-channel-drawer'

export interface ConnectTelegramBotDrawerProps extends BaseStepDrawer {
  resolve?: (value: unknown) => void
  onResolveFunc?: (value: unknown, type: TriggerChannelInputType) => unknown
  currentBotId?: string
}

export const ConnectTelegramBotDrawer = NiceModal.create(
  ({ stepId, resolve, onResolveFunc, currentBotId = '' }: ConnectTelegramBotDrawerProps) => {
    const { close, visible, closeAllDialogs } = useSheet()
    const { data: telegramBots, isLoading } = useGetTelegramBotsQuery()
    const { mutateAsync: registerTelegramBot, isPending } = useRegisterTelegramBotMutation()
    const [showTokenInput, setShowTokenInput] = useState(false)
    const [selectedBotId, setSelectedBotId] = useState(currentBotId)
    const [token, setToken] = useState('')

    const { edit } = useFlowDefaultData('telegramBotId')
    useEffect(() => {
      if (!telegramBots) return
      if (telegramBots.length === 0) setShowTokenInput(true)
    }, [telegramBots])

    function nextStep(botId: string) {
      void openSelectTelegramTriggerDrawer({
        botId,
        stepId,
      })
    }

    async function onConnect() {
      try {
        let botId = selectedBotId
        if (!botId || botId === 'new') {
          const { id } = await registerTelegramBot({ apiToken: token })
          botId = id
        }
        if (onResolveFunc) {
          const response = onResolveFunc(botId, 'telegram')
          edit(botId)

          if (resolve) {
            resolve(response)
            closeAllDialogs()
          } else {
            close()
          }
          return
        }
        nextStep(botId)
      } catch {
        //
      }
    }

    const connectDisabled = showTokenInput ? !token : !selectedBotId

    const { t } = useLocalTranslation(
      'workflowFeatures.setupTrigger.channel.telegram.connectBotDrawer',
    )

    return (
      <Sheet onOpenChange={closeAllDialogs} open={visible}>
        <SheetContent className="flex h-full flex-col">
          <SheetBackButton onClick={close} />
          <SheetTitle>Telegram</SheetTitle>
          <div className="mt-12 flex flex-col gap-6">
            {isLoading && (
              <div>
                <Skeleton className="mb-4 h-4 w-1/2" />
                <Skeleton className="h-12 w-full rounded-[50px]" />
              </div>
            )}
            {telegramBots && telegramBots?.length > 0 && (
              <div>
                <SheetLabel>{t('connectOrSelectExistingBot')}</SheetLabel>
                <Select
                  value={selectedBotId}
                  onValueChange={(value) => {
                    if (value === 'new') {
                      setShowTokenInput(true)
                    } else {
                      setShowTokenInput(false)
                    }
                    setSelectedBotId(value)
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um robô" />
                  </SelectTrigger>
                  <SelectContent>
                    {telegramBots?.map((bot) => (
                      <SelectItem key={bot.id} value={bot.id}>
                        {bot.username}
                      </SelectItem>
                    ))}
                    <SelectItem value="new">{t('registerNewBot')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            {showTokenInput && (
              <div>
                <SheetLabel>{t('apiTokeLabel')}</SheetLabel>
                <Input
                  placeholder={t('apiTokenPlaceholder')}
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                />
              </div>
            )}
            <Button
              className="flex min-w-[156px] justify-center"
              disabled={connectDisabled || isPending}
              onClick={() => void onConnect()}
              isLoading={isPending}
            >
              {t('connectBot')}
            </Button>
          </div>
          <button
            type="button"
            className="mt-auto mb-16 max-w-max font-semibold text-[13px] text-primary-800"
            onClick={() => void openConnectTelegramBotHelpModal()}
          >
            {t('connectBotHelper')}
          </button>
        </SheetContent>
      </Sheet>
    )
  },
)
