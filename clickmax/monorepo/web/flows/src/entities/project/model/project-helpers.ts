export interface ListProjectsParams {
  page: number
  perPage: number
}

export interface VerifyProjectNameResult {
  ok?: boolean
  error?: boolean
}

export interface GetProjectItem {
  id: string
  name: string
  slug: string
}

export interface GetProjectsResult {
  data: GetProjectItem[]
}

export interface CreateProjectResult {
  project: GetProjectItem
}
