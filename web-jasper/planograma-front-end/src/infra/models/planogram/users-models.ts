export interface GetUsersParams {
  perPage?: number
  search?: string
  orderBy?: string
  orderDirection?: string
  page?: number
  companyId?: number
}

export interface UpdateUsersStatusParams {
  companyId: number
  userId: number
}

export interface UpdateUserBody {
  id: number
  name: string
  email: string
  groupId: string
  storeIds: number[]
  isStockoutEmail: boolean
  companyId?: number
}

export interface UpdateUserPasswordBody {
  userId: number
  password: string
}

export interface CreateUserBody {
  name: string
  email: string
  groupId: string
  storeIds: number[]
  isStockoutEmail: boolean
  companyId?: number
}

export interface UsersQuantity {
  tenantUserPermitted: string
  totalUserActive: string
}

export function userTotalFromJson(json: Record<string, any>): UsersQuantity {
  return {
    tenantUserPermitted: json.tennant_user_permitted,
    totalUserActive: json.total_user_active
  }
}

export interface User {
  id: number
  name: string
  email: string
  isActive: boolean
  createdAt: string
  group: {
    id: string
    name: string
    isActive: boolean
  }
  stores: {
    id: number
    name: string
  }[]
  isEmailEnabled: boolean
}

export function userFromJson(json: Record<string, any>): User {
  return {
    id: json.id,
    name: json.name,
    email: json.email,
    isActive: json.is_active,
    createdAt: json.created_at,
    group: {
      id: json.group?.id,
      name: json.group?.name,
      isActive: json.group?.is_active
    },
    isEmailEnabled: json.is_email_enabled,
    stores: json?.stores
  }
}
