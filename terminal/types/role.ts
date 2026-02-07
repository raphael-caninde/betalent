export interface Role {
  id: string
  createdAt: string
  updatedAt: string
  name: string
  description: string | null
}

export interface ApiResponse<T> {
  data: T
  statusCode: number
}

export type ApiRolesListResponse = ApiResponse<Role[]>
