import { type Static, Type } from '@sinclair/typebox'
import {
  type FeatureFlags,
  type Groups,
  type OrganizationPlans,
  type OrganizationUserGroups,
  type OrganizationUserPermissions,
  type OrganizationUsers,
  type Organizations,
  type PermissionGroups,
  type Permissions,
  PermissionsAction,
  PermissionsSubject,
  type PlanLimits,
  type Plans,
  type Users,
} from '../types.js'
import {
  DateSchema,
  EmailSchema,
  MakeEnum,
  Nullable,
  PhoneSchema,
  Uuid,
  assertSchema,
} from '../utils.js'

declare global {
  export namespace KyselyTypes {
    export type FeatureFlagsConfig = Static<typeof FeatureFlagsConfigSchema>
    export type PermissionsConditions = Static<typeof PermissionsConditionsSchema>
  }
}

// Esse tipo é de um JSON, logo a SSOT é esse schema
export type PermissionsConditionsSchema = Static<typeof PermissionsConditionsSchema>
export const PermissionsConditionsSchema = Type.Record(Type.String(), Type.Unknown())

// Esse tipo é de um JSON, logo a SSOT é esse schema
export type FeatureFlagsConfigSchema = Static<typeof FeatureFlagsConfigSchema>
export const FeatureFlagsConfigSchema = Type.Object(
  {
    value: Type.Union([
      Type.Array(
        Type.Intersect([
          Type.Object({
            percentageOfUsers: Type.Optional(Type.Number()),
            userPermissions: Type.Optional(Type.Array(Type.String())),
          }),
          Type.Union([
            Type.Object({
              percentageOfUsers: Type.Number(),
            }),
            Type.Object({
              userPermissions: Type.Array(Type.String()),
            }),
          ]),
        ]),
      ),
      Type.Boolean(),
    ]),
  },
  { examples: [{ value: true }] },
)

export type PermissionsActionSchema = Static<typeof PermissionsActionSchema>
export const PermissionsActionSchema = MakeEnum(PermissionsAction)

export type PermissionsSubjectSchema = Static<typeof PermissionsSubjectSchema>
export const PermissionsSubjectSchema = MakeEnum(PermissionsSubject)

assertSchema<OrganizationsSchema, Organizations>()
export type OrganizationsSchema = Static<typeof OrganizationsSchema>
export const OrganizationsSchema = Type.Object({
  id: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),

  name: Type.String({ minLength: 3, maxLength: 100, examples: ['Psyche'] }),
})

assertSchema<UsersSchema, Users>()
export type UsersSchema = Static<typeof UsersSchema>
export const UsersSchema = Type.Object({
  id: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),
  lastLoginAt: Nullable(DateSchema),

  firstName: Type.String({ minLength: 3, maxLength: 100, examples: ['John'] }),
  lastName: Type.String({ minLength: 3, maxLength: 100, examples: ['Doe'] }),
  email: EmailSchema,
  password: Type.String(),
  phone: Nullable(PhoneSchema),
  origin: Nullable(Type.String()),
  termsOfServiceAcceptedAt: Nullable(DateSchema),
  privacyPolicyAcceptedAt: Nullable(DateSchema),
  marketingEmailsAcceptedAt: Nullable(DateSchema),
})

assertSchema<PlansSchema, Plans>()
export type PlansSchema = Static<typeof PlansSchema>
export const PlansSchema = Type.Object({
  id: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),

  name: Type.String({ minLength: 3, maxLength: 100 }),
})

assertSchema<PlanLimitsSchema, PlanLimits>()
export type PlanLimitsSchema = Static<typeof PlanLimitsSchema>
export const PlanLimitsSchema = Type.Object({
  id: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),

  planId: Uuid,

  key: Type.String({
    minLength: 3,
    maxLength: 100,
    pattern: /^[A-Z_]+$/.source,
    examples: ['AI_MODELS'],
  }),
  name: Type.String({ minLength: 3, maxLength: 100, examples: ['AI models'] }),
  limit: Type.Integer({ minimum: 0, examples: [2, 0] }),
})

assertSchema<FeatureFlagsSchema, FeatureFlags>()
export type FeatureFlagsSchema = Static<typeof FeatureFlagsSchema>
export const FeatureFlagsSchema = Type.Object({
  id: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),

  key: Type.String({
    minLength: 3,
    maxLength: 100,
    pattern: /^[A-Z_]+$/.source,
    examples: ['FEATURE_FLAG'],
  }),
  name: Type.String({ minLength: 3, maxLength: 100, examples: ['Feature flag'] }),
  config: FeatureFlagsConfigSchema,
})

assertSchema<PermissionsSchema, Permissions>()
export type PermissionsSchema = Static<typeof PermissionsSchema>
export const PermissionsSchema = Type.Object({
  id: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),

  action: PermissionsActionSchema,
  subject: PermissionsSubjectSchema,
  conditions: Nullable(PermissionsConditionsSchema),
  inverted: Type.Boolean(),
})

assertSchema<GroupsSchema, Groups>()
export type GroupsSchema = Static<typeof GroupsSchema>
export const GroupsSchema = Type.Object({
  id: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),

  name: Type.String({ minLength: 3, maxLength: 100, examples: ['user'] }),
})

assertSchema<PermissionGroupsSchema, PermissionGroups>()
export type PermissionGroupsSchema = Static<typeof PermissionGroupsSchema>
export const PermissionGroupsSchema = Type.Object({
  id: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),

  permissionId: Uuid,
  groupId: Uuid,
})

assertSchema<OrganizationPlansSchema, OrganizationPlans>()
export type OrganizationPlansSchema = Static<typeof OrganizationPlansSchema>
export const OrganizationPlansSchema = Type.Object({
  id: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),

  organizationId: Uuid,
  planId: Uuid,
})

assertSchema<OrganizationUsersSchema, OrganizationUsers>()
export type OrganizationUsersSchema = Static<typeof OrganizationUsersSchema>
export const OrganizationUsersSchema = Type.Object({
  id: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),

  organizationId: Uuid,
  userId: Uuid,
})

assertSchema<OrganizationUserPermissionsSchema, OrganizationUserPermissions>()
export type OrganizationUserPermissionsSchema = Static<typeof OrganizationUserPermissionsSchema>
export const OrganizationUserPermissionsSchema = Type.Object({
  id: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),

  organizationUserId: Uuid,
  permissionId: Uuid,
})

assertSchema<OrganizationUserGroupsSchema, OrganizationUserGroups>()
export type OrganizationUserGroupsSchema = Static<typeof OrganizationUserGroupsSchema>
export const OrganizationUserGroupsSchema = Type.Object({
  id: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),

  organizationUserId: Uuid,
  groupId: Uuid,
})
