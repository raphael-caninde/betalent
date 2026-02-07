import { type Static, Type } from '@sinclair/typebox'
import type { StepSchema } from '../steps/steps.js'
import { assertType, type ExtractTrueKeys, type SchemaKeys, type StepForType } from './utils.js'

// Assim para simplificar o tipo entre pacotes
export type StepUserSpecificKeysSchema = Static<typeof StepUserSpecificKeysSchema>
export const StepUserSpecificKeysSchema = Type.Union([
  Type.Literal('flowId'),
  Type.Literal('listId'),
  Type.Literal('tagId'),
  Type.Literal('productId'),
  Type.Literal('responseId'),
  Type.Literal('pageId'),
  Type.Literal('telegramBotId'),
  Type.Literal('instanceAllocationId'),
  Type.Literal('whatsappInstanceAllocationId'),
  Type.Literal('emailSenderSignatureId'),
  Type.Literal('ownerId'),
  Type.Literal('projectId'),
  Type.Literal('offerId'),
  Type.Literal('funnelId'),
])

assertType<StepUserSpecificKeysSchema, ExtractTrueKeys<typeof StepUserSpecificIds>>(true)

export type CollectedIdsSchema = Static<typeof CollectedIdsSchema>
export const CollectedIdsSchema = Type.Partial(
  Type.Record(StepUserSpecificKeysSchema, Type.Unsafe<Set<string>>(Type.Array(Type.String()))),
)

export const StepUserSpecificIds = {
  action: {
    input: {
      listId: true,
      tagId: true,
    },
  },
  collect: {},
  conditional: {
    input: {
      statements: {
        // (array)
        _: {
          listId: true,
          pageId: true,
          productId: true,
          responseId: true,
          tagId: true,
        },
      },
    },
  },
  debug: {},
  delay: {},
  invoke: {
    input: {
      flowId: true,
    },
  },
  send_message: {
    input: {
      whatsappInstanceAllocationId: true,
      emailSenderSignatureId: true,
      telegramBotId: true,
      target: {
        messageId: 'remove',
      },
    },
  },
  sequence: {},
  timeout: {},
  trigger: {
    triggerEventMatch: {
      funnelId: true,
      ownerId: true,
      pageId: true,
      projectId: true,
      tagId: true,
      telegramBotId: true,
      instanceAllocationId: true,
      offerId: true,
    },
    input: {
      listId: true,
    },
  },
} as const satisfies {
  [K in StepSchema['type']]: SchemaKeys<StepForType<K>>
}
