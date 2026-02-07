export interface Tool {
  id: string
  createdAt: string
  updatedAt: string
  deletedAt: string | null
  workspaceId: string
  name: string
  code: string
}

export interface CreateToolPayload {
  name: string
  code: string
}

export type UpdateToolPayload = Partial<CreateToolPayload>

interface ApiResponse<T> {
  data: T
  statusCode: number
}

export type ApiToolsListResponse = ApiResponse<Tool[]>

export type ApiSingleToolResponse = ApiResponse<Tool>

export interface ApiDeleteResponse {
  message: string
  statusCode: number
}
