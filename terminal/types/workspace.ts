export interface Workspace {
  id: string
  createdAt: string
  updatedAt: string
  deletedAt: string | null
  name: string
  slug: string
}

export interface GetWorkspacesResponse {
  data: Workspace[]
  statusCode: number
}
