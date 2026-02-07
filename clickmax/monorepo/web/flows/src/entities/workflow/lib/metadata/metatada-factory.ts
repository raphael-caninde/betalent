import type {
  FlowDefaultData,
  FlowDefaultDataAttributes,
} from '@/entities/workflow/lib/metadata/metatada-default-data-helpers'

export function createFlowMetadataDefault<T>(
  value: Exclude<T, undefined>,
  attrs?: FlowDefaultDataAttributes,
): FlowDefaultData<T> {
  const attributes: FlowDefaultDataAttributes = {
    locked: false,
    ...attrs,
  }

  return { value, attributes }
}
