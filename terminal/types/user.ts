import type { Role } from './role'

export interface User {
  id: string
  createdAt: string
  updatedAt: string
  deletedAt: string | null
  employeeId: string
  roleId: string
  name: string
  email: string
  emailVerified: boolean
  image: string | null
  roles?: Role
}

export interface CreateUserPayload {
  name: string
  email: string
  password?: string
  roleId: string
}

export type UpdateUserPayload = Partial<Omit<User, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt' | 'roles'>>

interface ApiResponse<T> {
  data: T
  statusCode: number
}

export type ApiUsersListResponse = ApiResponse<User[]>

export type ApiSingleUserResponse = ApiResponse<{
  user: User
  role: Role
}>

export interface ApiDeleteResponse {
  message: string
  statusCode: number
}
