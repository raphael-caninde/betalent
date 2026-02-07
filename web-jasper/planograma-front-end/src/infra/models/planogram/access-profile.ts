export interface InactiveAccessProfile {
  companyId: number
  groupId: number
}

export interface GetOneAccessProfile {
  companyId: number
  groupId: number
}

export interface CreateAccessProfile {
  companyId: number
  name: string
}

export interface ActiveAccessProfile {
  companyId: number
  groupId: number
}

export interface DeleteAccessProfile {
  companyId: number
  groupId: number
}

export interface AccessProfileParams {
  companyId: number
}

export interface AccessProfiles {
  id: number
  name: string
  isActive: boolean
}

export interface AccessProfilesGetOne {
  id: number
  name: string
  isActive: boolean
  usersCount: number
}

export interface AccessProfilesResponse {
  id: number
  name: string
  is_active: boolean
}

export interface AccessProfilesGetOneResponse {
  id: number
  name: string
  is_active: boolean
  users_count: number
}

export interface AccessProfileSelectedOptions {
  companyId?: number
  storeId?: number
}
