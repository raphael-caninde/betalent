import { AddressesSchema, UserInfosSchema, UsersSchema } from '@clickmax/models/api'
import { DateSchema, EmailSchema, HttpSchema, TelephoneSchema, Uuid } from '@clickmax/models/base'
import { type Static, Type } from '@sinclair/typebox'

export type UpdateUsersSchema = Static<typeof UpdateUsersSchema>
export const UpdateUsersSchema = Type.Object(
  {
    name: Type.String(),
    phone: Type.Optional(TelephoneSchema),
    birthDate: Type.Optional(DateSchema),
    kyc: Type.Optional(UsersSchema.properties.kyc),
    configs: Type.Optional(UsersSchema.properties.configs),
    cpf: Type.Optional(UserInfosSchema.properties.cpf),
    city: Type.Optional(AddressesSchema.properties.city),
    state: Type.Optional(AddressesSchema.properties.state),
    country: Type.Optional(AddressesSchema.properties.country),
    street: Type.Optional(AddressesSchema.properties.street),
    number: Type.Optional(AddressesSchema.properties.number),
    neighborhood: Type.Optional(AddressesSchema.properties.neighborhood),
    zipCode: Type.Optional(AddressesSchema.properties.zipCode),
    complement: Type.Optional(AddressesSchema.properties.complement),
  },
  { $id: 'UpdateUsersSchema' },
)

export type AddressParamsSchema = Static<typeof AddressParamsSchema>
export const AddressParamsSchema = Type.Omit(
  AddressesSchema,
  ['id', 'userId', 'createdAt', 'updatedAt', 'deletedAt'],
  { $id: 'AddressParamsSchema' },
)

export type UpdateUsersResponse = Static<typeof UpdateUsersResponse>
export const UpdateUsersResponse = Type.Object(
  {
    id: Uuid,
    firstName: Type.String(),
    lastName: Type.String(),
    email: EmailSchema,
  },
  { $id: 'UpdateUsersResponse' },
)

export type UpdateUsersImageResponse = Static<typeof UpdateUsersImageResponse>
export const UpdateUsersImageResponse = Type.Object(
  {
    signedUrl: Type.Optional(HttpSchema),
    finalUrl: Type.Optional(HttpSchema),
    filename: Type.String(),
  },
  { $id: 'UpdateUsersImageResponse' },
)
