export type PageResponse = {
  page: {
    id: string
    projectId: string
    domainId: string
    originalId: string
    funnelId: string | null
    name: string
    slug: string
    type: string
    description: string
    body: string | null
    script: string | null
    template: boolean
    mainCss: string | null
    seoName: string | null
    seoDescription: string | null
    seoKeyWords: string | null
    isMainPackPage: boolean
    isSearchEnginesEnabled: boolean
    socialMediaShareCompanyName: string | null
    socialMediaShareTitle: string | null
    socialMediaShareDescription: string | null
    sectionCss: string
    editorVersion: string
    configs: Record<string, unknown>
    tags: string[] | null
    packId: string | null
    category: string | null
    hex: string
    productIds: string[] | null
    hasPriority: boolean
    sharedInfo: {
      originalOwnerName: string
    }
    createdAt: string
    updatedAt: string
    projectName: string
    projectSlug: string
    domainName: string
    hasFunnel: boolean | null
    packName: string | null
    products: string[] | null
    url: string
    canDelete: boolean
    favIconUrl: string
    ogImageUrl: string
    imageUrl: string
    packImageUrl: string
  }
}

export type ListOnlyTemplatesResponse = {
  meta: {
    countItens: number
    countPages: number
    perPage: number
  }
  data: {
    id: string
    domainId: string
    projectId: string
    type: string
    editorVersion: string
    name: string
    description: string
    slug: string
    hex: string
    category: string
    template: boolean
    tags: string[]
    hasPriority: boolean
    isMainPackPage: boolean
    domainName: string
    projectSlug: string
    packName: string
    packId: string
    popular: string
    recent: string
    total: string
    url: string
    imageUrl: string
    packImage: string
  }[]
}
