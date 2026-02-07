import type { Static, TSchema } from '@sinclair/typebox'
import deepmerge from 'deepmerge'
import { JSONSchemaFaker } from 'json-schema-faker'

const refs: TSchema[] = []

export function mockSchema<
  M extends TSchema,
  // biome-ignore lint/complexity/noBannedTypes: Allow empty object as extension type
  T extends Record<string, unknown> | never = {},
>(schema: M, extensions?: T): T & Static<M> {
  const result = JSONSchemaFaker.generate(schema, refs) as Static<M> & T

  if (extensions) {
    return deepmerge<Static<M> & T>(result, extensions)
  }

  return result
}

mockSchema.addRef = refs.push.bind(refs)
