import { useGetDrawerPages } from '@/entities/workflow/model/hooks/use-drawer-query'
import { useCombineImportedStepData } from '@/features/workflow/step-base/model/step-data/use-combine-imported-step-data'

export function useStepPageFunnelList(funnelId: string) {
  const { data, ...query } = useGetDrawerPages(funnelId)

  const combinedData = useCombineImportedStepData(data)

  return { ...query, data: combinedData }
}
