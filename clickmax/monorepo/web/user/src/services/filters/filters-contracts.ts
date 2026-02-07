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
