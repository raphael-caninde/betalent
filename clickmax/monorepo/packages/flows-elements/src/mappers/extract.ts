import type { StepSchema } from '../steps/steps.js'
import { StepUserSpecificIds } from './fields.js'
import { hasKeys, type ValidInput } from './utils.js'

/**
 * Retorna uma cópia do SchemaKeys só que apenas com os ids presentes em `schema`.
 */
export function extractOwnedIds(
  schema: StepSchema,
  schemaKeys = StepUserSpecificIds[schema.type],
  root = true,
) {
  const mapped: any = {}

  if (root) {
    mapped.id = schema.id
  }

  for (const key in schema) {
    const value = schema[key as 'input']

    const deepSchemaKey = schemaKeys[key as keyof typeof schemaKeys] as
      | ValidInput
      | Record<string, ValidInput>

    if (!deepSchemaKey) {
      continue
    }

    // Se é um id
    if (typeof deepSchemaKey === 'string') {
      mapped[key] = deepSchemaKey
      continue
    }

    // obj nao tem esse valor
    if (!value) {
      continue
    }

    if (deepSchemaKey === true) {
      mapped[key] = true
      continue
    }

    let deepMapped: any = {}

    if (Array.isArray(value)) {
      for (let i = 0; i < value.length; i++) {
        const deepMappedItem = extractOwnedIds(value[i], deepSchemaKey._, false)

        if (hasKeys(deepMappedItem)) {
          deepMapped[i] = deepMappedItem
        }
      }
    } else {
      deepMapped = extractOwnedIds(value, deepSchemaKey, false)
    }

    if (hasKeys(deepMapped)) {
      mapped[key] = deepMapped
    }
  }

  return mapped
}
