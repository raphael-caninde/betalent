export interface Area {
  id: string
  createdAt: string
  updatedAt: string
  deletedAt: string | null
  workspaceId: string
  name: string
  latitude: string
  longitude: string
}

export interface CreateAreaPayload {
  name: string
  latitude: string
  longitude: string
}

export type UpdateAreaPayload = Partial<CreateAreaPayload>

interface ApiResponse<T> {
  data: T
  statusCode: number
}

export type ApiAreasListResponse = ApiResponse<Area[]>

export type ApiSingleAreaResponse = ApiResponse<Area>

export interface ApiDeleteResponse {
  message: string
  statusCode: number
}
