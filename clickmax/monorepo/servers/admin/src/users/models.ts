import { UserInfosSchema, UsersSchema } from '@clickmax/models/api'
import { StringEnum, TelephoneSchema } from '@clickmax/models/base'
import { type Static, Type } from '@sinclair/typebox'
import { Env } from '../util/environment.js'

export type CreateUserSchema = Static<typeof CreateUserSchema>
export const CreateUserSchema = Type.Object(
  {
    firstName: UsersSchema.properties.firstName,
    lastName: UsersSchema.properties.lastName,
    email: UsersSchema.properties.email,
    phone: Type.Optional(TelephoneSchema),
    cpf: Type.Optional(UserInfosSchema.properties.cpf),
    plan: StringEnum(Env.CLICKMAX_EXTERNAL_PLAN_CODES),
  },
  { $id: 'CreateUserSchema' },
)
