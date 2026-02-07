import type { MultipartFields } from '@fastify/multipart'

/**
 * Extracts specific fields from a `MultipartFields` object and returns them as a record.
 *
 * @template T - A string literal type representing the keys to be extracted.
 * @param fields - The `MultipartFields` object containing the fields to extract.
 * @param keys - An array of keys to extract from the `fields` object.
 * @returns A record where each key corresponds to the extracted field value as a string or `undefined` if the field is not present.
 *
 * @example
 * ```typescript
 * const fields: MultipartFields = {
 *   name: { value: 'John Doe' },
 *   age: { value: '30' },
 * };
 * const keys = ['name', 'age'] as const;
 * const result = extractFields(fields, keys);
 * // result: { name: 'John Doe', age: '30' }
 * ```
 */

function isFieldWithValue(field: unknown): field is { value: unknown } {
  return typeof field === 'object' && field !== null && 'value' in field
}

export function extractFields<T extends string>(
  fields: MultipartFields,
  keys: T[],
  options: { sanitize?: boolean } = {},
): Record<T, string | undefined> {
  return keys.reduce(
    (acc, key) => {
      const field = fields[key]

      let value: string | undefined

      if (Array.isArray(field)) {
        const first = field[0]
        if (isFieldWithValue(first)) {
          value = first.value?.toString()
        }
      } else if (isFieldWithValue(field)) {
        value = field.value?.toString()
      }

      if (options.sanitize && value) {
        value = value.replace(/</g, '&lt;').replace(/>/g, '&gt;').trim()
      }

      acc[key] = value
      return acc
    },
    {} as Record<T, string | undefined>,
  )
}
