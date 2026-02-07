import { useGetWhatsappAllocationsQuery } from '@/entities/whatsapp-instances/model/use-get-whatsapp-instance-allocations-query'
import { useCombineImportedStepData } from '@/features/workflow/step-base/model/step-data/use-combine-imported-step-data'

export function useStepWhatsappNumberList() {
  const { data, ...query } = useGetWhatsappAllocationsQuery()

  const combinedData = useCombineImportedStepData(
    data?.map((w) => ({ id: w.id, name: w.phoneNumber })),
  )

  return { ...query, data: combinedData }
}
