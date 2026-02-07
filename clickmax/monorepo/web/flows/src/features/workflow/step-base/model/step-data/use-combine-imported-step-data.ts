import type { ImportSharedFlowsResponseSchemaItem } from '@clickmax/flows-sdk'
import { useMemo } from 'react'
import { useImportFlowEntities } from '@/entities/workflow/model/import-workflow'

export function useCombineImportedStepData<T extends ImportSharedFlowsResponseSchemaItem>(
  data: T[] = [],
) {
  const importedData = useImportFlowEntities()

  return useMemo(() => {
    const mapped = data.map(({ id, name }) => ({ id, name })) ?? []

    return importedData.reduce((arr, impData) => {
      if (!arr?.find((t) => t.id === impData.id)) arr.push(impData)

      return arr
    }, mapped)
  }, [data, importedData])
}
