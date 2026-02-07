import { kClickMaxEvent, type Named } from '@clickmax/base-events'
import {
  type ObjectOptions,
  type Static,
  type TObject,
  type TProperties,
  type TSchema,
  Type,
} from '@sinclair/typebox'
import { createStepSchema } from '../steps/base.js'

export function createTriggerEvent<
  // All events must have a leadId property
  const T extends string,
  I extends Named<TObject<{ leadId: TSchema } & TProperties>>,
  const K extends (keyof Static<I>)[],
>(type: T, event: I, keys: K, options: Partial<ObjectOptions> & { $id: string }) {
  return createStepSchema(
    'trigger',
    {
      input: Type.Object({ type: Type.Literal(type) }),
      triggerEvent: Type.Literal(event[kClickMaxEvent]),
      triggerEventMatch: Type.Partial(Type.Pick(event, keys)),
    },
    options,
  )
}
