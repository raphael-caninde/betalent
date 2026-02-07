import type { FlowsWithStepsSchema } from '@clickmax/flows-sdk'
import { useCallback } from 'react'
import { proxy, useSnapshot } from 'valtio'
import type {
  FlowDefaultDataKey,
  FlowMetadata,
  GetFlowDefaultDataValue,
} from '@/entities/workflow/lib/metadata/metadata-helpers'
import {
  editDefaultData,
  loadMetadataFromWorkflow,
  lockDefaultData,
  unlockDefaultData,
} from '@/entities/workflow/lib/metadata/metadata-helpers'
import { createFlowMetadataDefault } from '@/entities/workflow/lib/metadata/metatada-factory'

const store = proxy<FlowMetadata>({
  defaultData: {
    emailSenderData: createFlowMetadataDefault({ senderSignatureId: '' }),
    telegramBotId: createFlowMetadataDefault(null),
    whatsappInstanceId: createFlowMetadataDefault(null),
  },
  interactivity: { interactive: false, shouldValidate: false, mode: 'closed' },
})

function loadFromWorkflow(workflow: FlowsWithStepsSchema, isShared: boolean) {
  loadMetadataFromWorkflow(store, workflow, isShared)

  return store
}

export function useFlowMetadata() {
  const snapshot = useSnapshot(store)

  return {
    store,
    snapshot,
    loadFromWorkflow,
  }
}

export function useFlowDefaultDataValues() {
  const { defaultData } = useSnapshot(store)

  function edit<K extends FlowDefaultDataKey>(key: K, value: GetFlowDefaultDataValue<K>) {
    editDefaultData(store.defaultData, key, value)
  }

  return {
    emailSenderData: defaultData.emailSenderData.value,
    telegramBotId: defaultData.telegramBotId.value,
    whatsappInstanceId: defaultData.whatsappInstanceId.value,
    edit,
  }
}

export function useFlowDefaultData<K extends FlowDefaultDataKey>(key: K) {
  const snapshot = useSnapshot(store) as FlowMetadata

  const data = snapshot.defaultData[key]

  const lock = useCallback(
    (value?: GetFlowDefaultDataValue<K>) => lockDefaultData(store.defaultData, key, value),
    [key],
  )

  const unlock = useCallback(
    (value?: GetFlowDefaultDataValue<K>) => unlockDefaultData(store.defaultData, key, value),
    [key],
  )

  const edit = useCallback(
    (value: GetFlowDefaultDataValue<K>) => editDefaultData(store.defaultData, key, value),
    [key],
  )

  return { data, lock, unlock, edit }
}

export function useFlowInteractivity() {
  const snapshot = useSnapshot(store)

  const { interactive, mode } = snapshot.interactivity

  return { interactive, mode, interactivity: store.interactivity }
}
