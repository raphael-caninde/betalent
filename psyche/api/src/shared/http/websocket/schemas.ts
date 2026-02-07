import { Uuid } from '@shared/database/utils.js'
import { Type } from '@sinclair/typebox'

export const WebsocketChatInputSchema = Type.Object({
  type: Type.Literal('chat'),
  data: Type.Object({
    message: Type.String(),
    chatId: Type.Optional(Uuid),
  }),
})

export const WebsocketInputSchema = Type.Union([WebsocketChatInputSchema])

export const WebSocketChatOutputSchema = Type.Object({
  type: Type.Literal('chat'),
  data: Type.Object({
    message: Type.String(),
    chatId: Type.String(),
  }),
})

export const WebsocketOutputInvalidSchemaErrorSchema = Type.Object({
  error: Type.String(),
  name: Type.Literal('InvalidSchema'),
  code: Type.Literal('invalid-schema'),
  errors: Type.Array(Type.Unknown()),
})

export const WebsocketOutputNoResponseErrorSchema = Type.Object({
  error: Type.String(),
  name: Type.Literal('NoResponse'),
  code: Type.Literal('no-response'),
})

export const WebsocketOutputUnknownTypeErrorSchema = Type.Object({
  error: Type.String(),
  name: Type.Literal('UnknownType'),
  code: Type.Literal('unknown-type'),
})

export const WebsocketOutputGenericErrorSchema = Type.Object({
  error: Type.String(),
  name: Type.String(),
  code: Type.Literal('generic'),
})

export const WebsocketOutputUnknownErrorSchema = Type.Object({
  error: Type.String(),
  name: Type.Literal('UnknownError'),
  code: Type.Literal('unknown-error'),
})

export const WebsocketOutputSchema = Type.Union([
  WebsocketOutputInvalidSchemaErrorSchema,
  WebsocketOutputNoResponseErrorSchema,
  WebsocketOutputUnknownTypeErrorSchema,
  WebsocketOutputGenericErrorSchema,
  WebsocketOutputUnknownErrorSchema,
  WebSocketChatOutputSchema,
])
