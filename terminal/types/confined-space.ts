export interface ConfinedSpace {
  id: string
  createdAt: string
  updatedAt: string
  deletedAt: string | null
  name: string
  tag: string
}

export interface CreateConfinedSpacePayload {
  name: string
  tag: string
}

export type UpdateConfinedSpacePayload = Partial<CreateConfinedSpacePayload>

interface ApiResponse<T> {
  data: T
  statusCode: number
}

export type ApiConfinedSpacesListResponse = ApiResponse<ConfinedSpace[]>

export type ApiSingleConfinedSpaceResponse = ApiResponse<ConfinedSpace>

export interface ApiDeleteResponse {
  message: string
  statusCode: number
}
