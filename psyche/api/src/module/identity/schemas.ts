import {
  GroupsSchema,
  OrganizationsSchema,
  PermissionGroupsSchema,
  PermissionsSchema,
  UsersSchema,
} from '@shared/database/schemas/identity.js'
import { PasswordSchema } from '@shared/database/utils.js'
import { Type } from '@sinclair/typebox'

export const LoginBodySchema = Type.Object({
  email: UsersSchema.properties.email,
  password: PasswordSchema,
})

export const UserResponseSchema = Type.Object({
  id: UsersSchema.properties.id,
  email: UsersSchema.properties.email,
  firstName: UsersSchema.properties.firstName,
  lastName: UsersSchema.properties.lastName,
  phone: UsersSchema.properties.phone,
  permissions: Type.Optional(
    Type.Array(
      Type.Object({
        action: PermissionsSchema.properties.action,
        subject: PermissionsSchema.properties.subject,
        conditions: PermissionsSchema.properties.conditions,
        inverted: PermissionsSchema.properties.inverted,
      }),
    ),
  ),
  organizations: Type.Optional(
    Type.Array(
      Type.Object({
        id: OrganizationsSchema.properties.id,
        name: OrganizationsSchema.properties.name,
      }),
    ),
  ),
  groups: Type.Optional(
    Type.Array(
      Type.Object({
        id: GroupsSchema.properties.id,
        name: GroupsSchema.properties.name,
        createdAt: GroupsSchema.properties.createdAt,
      }),
    ),
  ),
})

export const ChangePasswordSchema = Type.Object({
  newPassword: PasswordSchema,
  oldPassword: PasswordSchema,
})

export const TermsAcceptanceSchema = Type.Object({
  termsOfService: Type.Boolean(),
  privacyPolicy: Type.Boolean(),
  marketingEmails: Type.Optional(Type.Boolean({ default: false })),
})

export const CreateUserSchema = Type.Object({
  firstName: UsersSchema.properties.firstName,
  lastName: UsersSchema.properties.lastName,
  email: UsersSchema.properties.email,
  password: PasswordSchema,
  termsAcceptance: TermsAcceptanceSchema,
})

export const UpdateUserSchema = Type.Object({
  firstName: Type.Optional(UsersSchema.properties.firstName),
  lastName: Type.Optional(UsersSchema.properties.lastName),
  email: Type.Optional(UsersSchema.properties.email),
  phone: Type.Optional(UsersSchema.properties.phone),
})

export const OrganizationResponseSchema = Type.Object({
  id: OrganizationsSchema.properties.id,
  name: OrganizationsSchema.properties.name,
  createdAt: OrganizationsSchema.properties.createdAt,
})

export const CreateOrganizationSchema = Type.Object({
  name: OrganizationsSchema.properties.name,
})

export const UpdateOrganizationSchema = Type.Object({
  name: Type.Optional(OrganizationsSchema.properties.name),
})

export const HtmlResponseSchema = Type.String({
  contentMediaType: 'text/html',
})

export const createUserByFileResponseSchema = Type.Array(
  Type.Object({
    user: UsersSchema.properties.id,
    organization: OrganizationsSchema.properties.id,
  }),
)

export const CreateGroupSchema = Type.Object({
  name: Type.String(),
  permissionIds: Type.Array(Type.String()),
})

export const UpdateGroupSchema = Type.Object({
  name: Type.String(),
})

export const CreatePermissionsGroup = Type.Object({
  permissionIds: Type.Array(Type.String()),
})

export const GroupResponseSchema = Type.Object({
  id: GroupsSchema.properties.id,
  name: GroupsSchema.properties.name,
  createdAt: OrganizationsSchema.properties.createdAt,
})

export const GroupByIdResponseSchema = Type.Object({
  id: GroupsSchema.properties.id,
  createdAt: GroupsSchema.properties.createdAt,
  updatedAt: GroupsSchema.properties.updatedAt,
  deletedAt: Type.Optional(GroupsSchema.properties.deletedAt),
  name: GroupsSchema.properties.name,
})

export const PermissionGroupResponseSchema = Type.Object({
  id: PermissionGroupsSchema.properties.id,
  permissionId: PermissionGroupsSchema.properties.permissionId,
  groupId: PermissionGroupsSchema.properties.groupId,
  createdAt: PermissionGroupsSchema.properties.createdAt,
})

export const PermissionResponseSchema = Type.Object({
  id: PermissionsSchema.properties.id,
  action: PermissionsSchema.properties.action,
  subject: PermissionsSchema.properties.subject,
  conditions: PermissionsSchema.properties.conditions,
  inverted: PermissionsSchema.properties.inverted,
})

export const CreateOrganizationUserSchema = Type.Object({
  name: UsersSchema.properties.firstName,
  email: UsersSchema.properties.email,
  groupId: GroupsSchema.properties.id,
})

export const OrganizationUserResponseSchema = Type.Object({
  orgUserId: UsersSchema.properties.id,
  name: UsersSchema.properties.firstName,
  email: UsersSchema.properties.email,
  group: Type.Object({
    id: GroupsSchema.properties.id,
    name: GroupsSchema.properties.name,
  }),
})

export const UpdateOrganizationUserGroupSchema = Type.Object({
  groupId: GroupsSchema.properties.id,
})
