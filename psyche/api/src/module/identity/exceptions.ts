export class UserNotFound extends Error {
  override message = 'User not found'
  override name = 'UserNotFound'
}

export class EmailAlreadyExists extends Error {
  override message = 'Email already exists'
  override name = 'EmailAlreadyExists'
}

export class PasswordMismatch extends Error {
  override message = 'Password mismatch'
  override name = 'PasswordMismatch'
}

export class OrganizationNotFound extends Error {
  override message = 'Organization not found'
  override name = 'OrganizationNotFound'
}

export class TemplateRenderingFailed extends Error {
  override message = 'Template rendering failed'
  override name = 'TemplateRenderingFailed'
}

export class InvalidOrMissingTemplate extends Error {
  constructor(param: string) {
    super(`${param}`)
    this.name = 'InvalidOrMissingTemplate'
  }
}

export class WrongPassword extends Error {
  override message = 'Incorrect password'
  override name = 'WrongPassword'
}

export class TermsNotAccepted extends Error {
  override message = 'At least one of privacy policy or terms of service must be accepted'
  override name = 'TermsNotAccepted'
}
export class GroupNotFound extends Error {
  override message = 'Group not found'
  override name = 'GroupNotFound'
}
export class PermissionNotFound extends Error {
  override message = 'Permission not found'
  override name = 'PermissionNotFound'
}
export class InsufficientPermissions extends Error {
  override message = 'Insufficient permissions'
  override name = 'InsufficientPermissions'
}

export class OrganizationUserNotFound extends Error {
  override message = 'Organization User Not Found'
  override name = 'OrganizationUserNotFound'
}

export class UserAlreadyExists extends Error {
  override message = 'User already exists'
  override name = 'UserAlreadyExists'
}
