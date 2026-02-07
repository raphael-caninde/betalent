export interface PermissionsParams {
  companyId: number
  groupId: number
}

export interface UpdatePermissions {
  companyId: number
  groupId: number
  screens: Array<string>
}

export interface PermissionsResponse {
  group_id: number
  screens_by_module: Record<string, Array<string>>
}
