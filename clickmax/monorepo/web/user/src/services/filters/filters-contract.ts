export interface FiltersDomain {
  value: string
  name: string
  originalName: string
  origin: string
}

export interface FiltersDomainResponse {
  domains: [
    {
      id: string
      name: string
      origin: string
      pageId: string | null
    },
  ]
}

export interface FiltersPages {
  name: string
  value: string
}

export interface FiltersPagesResponse {
  pages: [
    {
      id: string
      name: string
    },
  ]
}

export interface GetPacksRequest {
  projectSlug: string
}

export type Pack = {
  id: string
  name: string
  hex: string
  category: string
}

export interface GetPacksResponse {
  meta: {
    total?: number
  }
  data: Pack[]
}
