export interface IdentityUser {
  email: string | null
  id: number
  isActive: boolean
  name: string
  tenantId: number
  username: string
}

export interface Me {
  email: string | null
  id: number
  isActive: boolean
  name: string
  tenantId: number
  username: string
  createdAt: string
  isWebjasperUser: boolean
  group: {
    id: number
    name: string
    isActive: boolean
  }
  permissions: Array<string>
  screens: Record<string, any>
  featureFlag?: {
    id: number
    name: string
    feature_key: string
  }[]
}
export function identityUserFromJson(json: Record<string, any>): IdentityUser {
  return {
    email: json.email,
    id: json.id,
    isActive: !!json.is_active,
    name: json.name,
    tenantId: json.tenant_id,
    username: json.username
  }
}

export function meFromJson(json: Record<string, any>): Me {
  return {
    email: json.email,
    id: json.id,
    isActive: !!json.is_active,
    name: json.name,
    tenantId: json.tenant_id,
    username: json.username,
    createdAt: json.created_at,
    isWebjasperUser: json.is_webjasper_user,
    group: {
      id: json?.group?.id,
      name: json?.group?.name,
      isActive: json?.group?.is_active
    },
    permissions: json?.permissions,
    screens: json?.screens,
    featureFlag: json?.feature_flag
  }
}

export interface LoginInput {
  username: string
  password: string
}

export interface ResetPasswordInput {
  token: string
  email: string
  password: string
  password_confirmation: string
}

export interface UpdatePasswordBody {
  password: string
  passwodConfirmation: string
  actualPassword: string
}

export interface ForgotPasswordInput {
  email: string
}
