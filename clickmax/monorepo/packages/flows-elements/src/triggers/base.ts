import {
  type ObjectOptions,
  type TLiteral,
  type TObject,
  type TProperties,
  Type,
} from '@sinclair/typebox'

export function createTriggerSchema<const T extends string, P extends TProperties>(
  type: T,
  properties: P,
  options: Partial<ObjectOptions> & { $id: string },
): TObject<{ type: TLiteral<T> } & P> {
  return Type.Object(
    {
      type: Type.Literal(type),
      ...properties,
    },
    options,
  )
}
