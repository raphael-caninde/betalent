import {
  type ObjectOptions,
  type Static,
  type TLiteral,
  type TObject,
  type TOptional,
  type TSchema,
  type TString,
  Type,
} from '@sinclair/typebox'
import { type FlowsStepSchema, StepMetaSchema, type StepType, Uuid } from '../util/external.js'

// Tipo usado para referenciar o meta
export const RefStepMetaSchema: typeof StepMetaSchema = {
  ...StepMetaSchema,
  $id: 'StepMeta',
}

export type StaticStepMetaSchema = Static<typeof StepMetaSchema>
export type StaticStepTargetSchema = Static<typeof FlowsStepSchema>

/**
 * Cria um schema de step para ser usado com {@link createStep}
 */
export function createStepSchema<
  const T extends StepType,
  P extends { [K in keyof (typeof FlowsStepSchema)['properties']]?: TSchema },
>(
  type: T,
  properties: P,
  options: Partial<ObjectOptions> & { $id: string },
): TObject<
  (P extends { target: TSchema }
    ? {
        id: TString
        type: TLiteral<T>
        meta: TOptional<typeof StepMetaSchema>
      }
    : {
        id: TString
        type: TLiteral<T>
        meta: TOptional<typeof StepMetaSchema>
        target: TOptional<TString>
      }) &
    P
> {
  // @ts-expect-error - This is a required generics typefuckery to avoid infinite type
  // instantiation in the TS compiler itself when this code is loaded as a
  // external library.
  //
  // No other deep ternaries will work in this case.
  //
  // All @ts-expect-error comments are here to speed up compilation times by avoiding
  // typecheck any code here.
  return Type.Object(
    {
      id: Uuid,
      type: Type.Literal(type),
      //@ts-expect-error
      meta: Type.Optional(Type.Ref(RefStepMetaSchema)),
      ...properties,
      target: Type.Optional(properties.target || Uuid),
    },
    options,
  )
}
