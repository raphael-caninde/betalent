import {
  type ObjectOptions,
  type TLiteral,
  type TLiteralValue,
  type TObject,
  type TProperties,
  Type,
} from '@sinclair/typebox'

/**
 * Creates a conditional schema
 */
export function createConditional<const N extends TLiteralValue, P extends TProperties>(
  name: N,
  properties: P,
  options: Partial<ObjectOptions> & { $id: string },
): TObject<{ type: TLiteral<N> } & P> {
  return Type.Object(
    {
      type: Type.Literal(name),
      ...properties,
    },
    options,
  )
}
