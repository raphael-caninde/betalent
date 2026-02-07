import type { FlowsWithStepsSchema, ImportSharedFlowsResponseSchema } from '@clickmax/flows-sdk'
import { proxy, useSnapshot } from 'valtio'
import type {
  ImportFlowData,
  ImportFlowStepDataMap,
  ImportFlowStepType,
} from '@/entities/workflow/lib/import/import-helpers'
import { loadImportSteps, setImportData } from '@/entities/workflow/lib/import/import-steps'

const store = proxy<ImportFlowData>({
  importSteps: [],
  entities: [],
})

const actions = {
  load(flow: FlowsWithStepsSchema) {
    loadImportSteps(store, flow)
  },
  loadEntities(flowEntities: ImportSharedFlowsResponseSchema) {
    store.entities = flowEntities
  },
  setData<T extends ImportFlowStepType>(index: number, data: ImportFlowStepDataMap[T]) {
    setImportData(store, index, data)
  },
}

export function useImportFlow() {
  const snapshot = useSnapshot(store)

  return { store, snapshot, actions }
}

export function useImportFlowEntities() {
  return useSnapshot(store).entities as ImportSharedFlowsResponseSchema
}
