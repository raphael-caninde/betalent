export interface WorkspaceDTO {
  name: string
}

export interface WorkspaceWithSlugDTO extends WorkspaceDTO {
  id: string
  slug: string
}
