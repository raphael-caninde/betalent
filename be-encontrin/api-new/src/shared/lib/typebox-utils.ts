import type { Static, TSchema } from '@sinclair/typebox'
import { Ajv, type ErrorObject } from 'ajv'
import addErrors from 'ajv-errors'
import addFormats from 'ajv-formats'

type RawData = Buffer | ArrayBuffer | Buffer[] | string

const ajv = new Ajv({
  allErrors: true,
  removeAdditional: true,
  coerceTypes: true,
})

// @ts-expect-error
addFormats(ajv, ['email', 'time', 'uri', 'uuid']).addKeyword('kind').addKeyword('modifier')
// @ts-expect-error
addErrors(ajv)

export function parse<T extends TSchema>(
  schema: T,
  data: RawData,
): [null, Static<T>] | [Array<ErrorObject> | Error, null] {
  try {
    const string = data.toString()

    if (string.length === 0) {
      return [new Error('empty message'), null]
    }

    const json = JSON.parse(string.toString())
    const error = isValid(schema, json)

    if (error) {
      return [error, null]
    }

    return [null, json as Static<T>]
  } catch (error) {
    if (error instanceof SyntaxError) {
      return [new Error('invalid json'), null]
    }

    return [error as Error, null]
  }
}

export function serialize<T extends TSchema>(
  schema: T,
  data: Static<T>,
): [null, string] | [Array<ErrorObject> | Error, null] {
  try {
    const error = isValid(schema, data)

    if (error) {
      return [error, null]
    }

    return [null, JSON.stringify(data)]
  } catch (error) {
    return [error as Error, null]
  }
}

function isValid<T extends TSchema>(schema: T, data: unknown): Array<ErrorObject> | Error | null {
  const validate = ajv.compile<T>(schema)
  const isValid = validate(data)

  if (!isValid || validate.errors?.length) {
    if (validate.errors?.length) {
      return validate.errors
    }

    /**
     * Provavelmente nunca vai cair aqui, mas é bom ter um fallback
     */
    return new Error('generic error')
  }

  return null
}
