import { useGetSenderSignaturesQuery } from '@/entities/email/model/use-get-senders-signatures-query'
import { useCombineImportedStepData } from '@/features/workflow/step-base/model/step-data/use-combine-imported-step-data'

export function useStepEmailList() {
  const { data, ...query } = useGetSenderSignaturesQuery()

  const combinedData = useCombineImportedStepData(
    data?.data.map((e) => ({ id: e.id, name: e.emailAddress })),
  )

  return { ...query, data: combinedData }
}
