import { useGetContactListQuery } from '@/entities/lead/model/use-get-contact-list-query'
import { useCombineImportedStepData } from '@/features/workflow/step-base/model/step-data/use-combine-imported-step-data'

export function useStepContactList() {
  const { data, ...query } = useGetContactListQuery()

  const combinedData = useCombineImportedStepData(data?.data)

  return { ...query, data: combinedData }
}
