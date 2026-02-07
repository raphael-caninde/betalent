export interface Store {
  id: number
  name: string
}

export interface Group {
  id: number
  name: string
  is_active: boolean
}

export interface UserProfile {
  id: number
  name: string
  email: string
  is_active: boolean
  group: Group
  created_at: string
  stores: Store[]
}

export function userTenantFromJson(json: UserProfile): UserProfile {
  return {
    id: json.id,
    name: json.name,
    email: json.email,
    is_active: json.is_active,
    group: {
      id: json.group.id,
      name: json.group.name,
      is_active: json.group.is_active
    },
    created_at: json.created_at,
    stores: json.stores
  }
}
