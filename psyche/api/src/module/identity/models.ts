export type CreateUserModel = {
  firstName: string
  lastName: string
  email: string
  password: string
  termsAcceptance: {
    termsOfService: boolean
    privacyPolicy: boolean
    marketingEmails?: boolean
  }
}

export type createUserByFileModel = {
  Nome: string
  Email: string
  Telefone: string
  Cargo: string
  Data: string
}
export type UpdateUserModel = {
  firstName?: string
  lastName?: string
  email?: string
  phone?: string | null
}

export type CreateOrganizationModel = {
  name: string
}

export type UpdateOrganizationModel = {
  name?: string
}

export type ChangePasswordUserModel = {
  oldPassword: string
  newPassword: string
}

export type CreateGroupModel = {
  name: string
  organizationId: string
  permissionIds: string[]
}

export type UpdateGroupModel = {
  name: string
}

export type CreateGroupPermissionsModel = {
  permissionIds: string[]
}

export type CreateOrganizationUserModel = {
  email: string
  groupId: string
}

export type UpdateOrgUserGroupModel = {
  groupId: string
}
