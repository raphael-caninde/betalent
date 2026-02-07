import { useGetTelegramBotsQuery } from '@/entities/telegram-bot/model/use-get-telegram-bots-query'
import { useCombineImportedStepData } from '@/features/workflow/step-base/model/step-data/use-combine-imported-step-data'
export function useStepTelegramBotList() {
  const { data, ...query } = useGetTelegramBotsQuery()

  const combinedData = useCombineImportedStepData(
    data?.map((b) => ({ id: b.id, name: b.username })),
  )

  return { ...query, data: combinedData }
}
