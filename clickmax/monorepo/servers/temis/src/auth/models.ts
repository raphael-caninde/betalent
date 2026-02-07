import { AddressesSchema, ProjectsSchema, UserInfosSchema, UsersSchema } from '@clickmax/models/api'
import { DateSchema, DateStrSchema, EmailSchema, Nullable } from '@clickmax/models/base'
import { PlansSubscriptionChangesSchema } from '@clickmax/models/payments'
import { type Static, Type } from '@sinclair/typebox'

export type LoginSchema = Static<typeof LoginSchema>
export const LoginSchema = Type.Object({
  email: EmailSchema,
  password: Type.String({ minLength: 1 }),
  remember: Type.Optional(Type.Boolean()),
})

export type AccessSchema = Static<typeof AccessSchema>
export const AccessSchema = Type.Partial(
  Type.Object({
    legacy: Type.Boolean(),
    features: Type.Optional(
      Type.Object({
        plan_type: Type.Optional(Type.String()),
        cloakers: Type.Optional(Type.String()),
        funnels: Type.Optional(Type.Number()),
        pages: Type.Optional(Type.Number()),
        tags: Type.Optional(Type.Number()),
        products: Type.Optional(Type.Number()),
        ticto_code: Type.Optional(Type.String()),
      }),
    ),
    plan: Type.String(),
    secondaryPlansTypes: Type.Array(Type.String()),
    isPlanExpired: Type.Boolean(),
    expireAt: DateSchema,
    trial: Type.Boolean(),
    productId: Type.String(),
    mainPlan: Type.String(),
    mainPlanHash: Type.String(),
    mainPlanType: Type.String(),
    secondaryPlansIds: Type.Array(Type.String()),
    manualUpgrade: Type.Boolean(),
    expired: Type.Boolean(),
    status: Type.String(),
    debug: Type.Number(),
  }),
  { $id: 'AccessSchema' },
)

export type ProfileSchema = Static<typeof ProfileSchema>
export const ProfileSchema = Type.Composite(
  [
    Type.Omit(UsersSchema, ['password', 'token', 'code']),
    Type.Optional(UserInfosSchema),
    Type.Optional(AddressesSchema),
    Type.Object({
      hash: Type.String(),
      defaultProject: Type.Optional(Type.Pick(ProjectsSchema, ['id', 'slug'])),
      uxAssociatesProject: Type.Optional(Type.Pick(ProjectsSchema, ['id', 'slug'])),
      flags: Type.Object({
        workflowEnabled: Type.Boolean(),
        exportLeadCsvDetailedEnabled: Type.Boolean(),
        conditionalFlowEnabled: Type.Boolean({ default: true }),
        productEnabled: Type.Boolean({ default: true }),
        coproductEnabled: Type.Boolean({ default: true }),
        crmEnabled: Type.Boolean({ default: true }),
        isViewModalVideoClickmax: Type.Boolean({ default: true }),
      }),
      version: Type.Optional(Type.String()),
    }),
  ],
  { $id: 'ProfileSchema' },
)

export type GetProfileResponseSchema = Static<typeof GetProfileResponseSchema>
export const GetProfileResponseSchema = Type.Object(
  {
    profile: ProfileSchema,
    access: AccessSchema,
    onGoingPlansSubscriptionChanges: Type.Optional(
      Type.Composite([
        Type.Omit(PlansSubscriptionChangesSchema, [
          'createdAt',
          'updatedAt',
          'scheduledExpirationDate',
          'canceledAt',
          'failedAt',
          'pausedAt',
        ]),
        Type.Object({
          createdAt: DateStrSchema,
          updatedAt: DateStrSchema,
          scheduledExpirationDate: Nullable(DateStrSchema),
          canceledAt: Nullable(DateStrSchema),
          failedAt: Nullable(DateStrSchema),
          pausedAt: Nullable(DateStrSchema),
        }),
      ]),
    ),
  },
  { $id: 'GetProfileResponseSchema' },
)

export type VerifyCodeSchema = Static<typeof VerifyCodeSchema>
export const VerifyCodeSchema = Type.Object(
  {
    email: EmailSchema,
    code: Type.String({ minLength: 6, maxLength: 6 }),
  },
  { $id: 'VerifyCodeSchema' },
)

export type VerifyTokenSchema = Static<typeof VerifyTokenSchema>
export const VerifyTokenSchema = Type.Object(
  {
    email: EmailSchema,
    token: Type.String(),
  },
  { $id: 'VerifyTokenSchema' },
)

export type ChangePasswordSchema = Static<typeof ChangePasswordSchema>
export const ChangePasswordSchema = Type.Object(
  {
    password: UsersSchema.properties.password,
    oldPassword: UsersSchema.properties.password,
  },
  { $id: 'ChangePasswordSchema' },
)

export type ResetPasswordSchema = Static<typeof ResetPasswordSchema>
export const ResetPasswordSchema = Type.Union(
  [
    Type.Object({
      token: Type.String(),
      newPassword: UsersSchema.properties.password,
      email: EmailSchema,
    }),
    Type.Object({
      code: Type.String({ minLength: 6, maxLength: 6 }),
      newPassword: UsersSchema.properties.password,
      email: EmailSchema,
    }),
  ],
  { $id: 'ResetPasswordSchema' },
)
