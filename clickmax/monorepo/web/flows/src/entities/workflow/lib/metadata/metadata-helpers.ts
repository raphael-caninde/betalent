import type { FlowsWithStepsSchema } from '@clickmax/flows-sdk'
import {
  type FlowInteractivity,
  loadInteractivityFromWorkflow,
} from '@/entities/workflow/lib/metadata/metadata-interactivity-helpers'
import {
  type FlowDefaultDataMap,
  loadDefaultDataFromStep,
} from '@/entities/workflow/lib/metadata/metatada-default-data-helpers'

export interface FlowMetadata {
  defaultData: FlowDefaultDataMap
  interactivity: FlowInteractivity
}

export function loadMetadataFromWorkflow(
  source: FlowMetadata,
  flow: FlowsWithStepsSchema,
  isShared: boolean,
) {
  loadInteractivityFromWorkflow(source.interactivity, flow, isShared)

  for (const step of flow.steps) {
    loadDefaultDataFromStep(source.defaultData, step)
  }
}

export * from './metatada-default-data-helpers'
