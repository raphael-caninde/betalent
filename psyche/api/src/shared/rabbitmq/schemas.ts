import { type Static, Type } from '@sinclair/typebox'

const UserCreateSchema = Type.Object({
  userId: Type.Number(),
  name: Type.String(),
})

const UserListSchema = Type.Object({
  userId: Type.Number(),
  name: Type.String(),
})

export const RabbitmqSchemas = {
  'user.create': UserCreateSchema,
  'user.list': UserListSchema,
}

export type RabbitmqSchemaTypes = {
  [T in keyof typeof RabbitmqSchemas]: Static<(typeof RabbitmqSchemas)[T]>
}
