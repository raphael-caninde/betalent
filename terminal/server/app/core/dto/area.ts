export interface AreaDTO {
  name: string
  workspaceId: string
  latitude: number
  longitude: number
}

export interface UpdateAreaDTO extends AreaDTO {
  id: string
}
