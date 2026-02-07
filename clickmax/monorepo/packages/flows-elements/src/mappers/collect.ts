import type { StepSchema } from '../steps/steps.js'
import {
  type CollectedIdsSchema,
  StepUserSpecificIds,
  type StepUserSpecificKeysSchema,
} from './fields.js'
import type { ValidInput } from './utils.js'

/**
 * Returns a map of all ids present in the schema.
 */
export function collectIds(
  ids: CollectedIdsSchema,
  schema: StepSchema,
  schemaKeys: (typeof StepUserSpecificIds)[keyof typeof StepUserSpecificIds] = StepUserSpecificIds[
    schema.type
  ],
): void {
  for (const key in schema) {
    const value = schema[key as 'input']

    const deepSchemaKey = schemaKeys[key as keyof typeof schemaKeys] as
      | ValidInput
      | Record<string, ValidInput>

    if (!deepSchemaKey) {
      continue
    }

    // Se é um id
    if (typeof deepSchemaKey === 'string' || !value) {
      continue
    }

    if (deepSchemaKey === true) {
      ids[key as StepUserSpecificKeysSchema] ??= new Set()

      if (Array.isArray(value)) {
        for (const item of value) {
          ids[key as StepUserSpecificKeysSchema]!.add(item)
        }
      } else {
        ids[key as StepUserSpecificKeysSchema]!.add(value)
      }
      continue
    }

    if (Array.isArray(value)) {
      for (const item of value) {
        collectIds(ids, item, deepSchemaKey._)
      }
    } else {
      collectIds(ids, value, deepSchemaKey)
    }
  }
}
