type PageType =
  | 'Presell'
  | 'Upsell'
  | 'Captura'
  | 'Vendas'
  | 'Downsell'
  | 'Advertorial'
  | 'Obrigado'
  | 'Quiz'
  | 'Termos/Privacidade'
  | 'VSL'
  | 'Webinário'
  | 'Bloco'
  | 'Checkout'

export interface Page {
  id: string
  domainId: string
  type: PageType
  editorVersion: string
  name: string
  description: string
  slug: string
  hex: string
  category: string
  projectId: string
  projectSlug: string
  domainName: string
  funnelName: string | null
  packName: string
  uniqueViews: number
  totalViews: number
  url: string
  imageUrl: string
  packImage: string
}

export type ListPageRequest = {
  projectSlug: string
  page: number
  perPage: number
  column: string
  order: string
  funnelId: string
  type: string
}

export type ListPageResponse = {
  meta: {
    countItens: number
    countPages: number
    perPage: string
  }
  data: Array<Page>
}

export type ShowPageRequest = {
  projectSlug: string
  pageSlug?: string
}

export type ShowPageResponse = {
  page: {
    id: string
    projectId: string
    domainId: string
    originalId: string | null
    funnelId: string | null
    name: string
    slug: string
    type: PageType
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
    configs: {
      category: string
      publishBlockTemplate: boolean
      formRedirectUrl?: string
      scriptHead?: string
      scriptPixel?: string
      scriptGTM?: string
    }
    tags: string[]
    packId: string | null
    category: string
    hex: string
    productIds: string | null
    hasPriority: boolean
    sharedInfo: unknown
    createdAt: string
    updatedAt: string
    projectName: string
    projectSlug: string
    domainName: string
    hasFunnel: string | null
    packName: string | null
    products: string | null
    url: string
    canDelete: boolean
    favIconUrl: string
    ogImageUrl: string
    imageUrl: string
    packImageUrl: string
  }
}

export type ShowPageInfoResponse = {
  page: {
    id: string
    projectId: string
    domainId: string
    originalId: string | null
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
    tags: string[]
    packId: string
    category: string
    hex: string
    productIds: string[] | null
    hasPriority: boolean
    sharedInfo: Record<string, unknown>
    createdAt: string
    updatedAt: string
    projectName: string
    projectSlug: string
    domainName: string
    packName: string
    products: string[] | null
    url: string
    canDelete: boolean
    favIconUrl: string
    ogImageUrl: string
    imageUrl: string
    packImageUrl: string
  }
}

export interface CreatePageRequest {
  name: string
  description: string
  domainId: string
  slug: string
  type: string
  configs?: {
    formRedirectUrl: string
  }
  editorVersion: string
  templateId?: string
  projectSlug: string
}

export interface CreatePageResponse {
  page: {
    id: string
    projectId: string
    domainId: string
    originalId: string | null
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
    sectionCss: string | null
    editorVersion: string
    tags: string[]
    packId: string
    category: string
    hex: string
    productIds: string[] | null
    hasPriority: boolean
    createdAt: string
    updatedAt: string
  }
}

export interface EditPageRequest {
  projectSlug: string
  pageSlug: string
  name?: string
  description?: string
  type?: string
  category?: string
  funnelId?: string
  seoName?: string | null
  seoDescription?: string | null
  script?: string | null
  body?: string | null
  slug?: string
  configs?: Record<string, unknown>
  domainId?: string
  packId?: string
  publishTemplate?: boolean
  hasPriority?: boolean
}

export interface DeletePageRequest {
  projectSlug: string
  pageSlug: string
}

export interface DuplicatePageRequest {
  projectSlug: string
  pageSlug: string
}

export interface GetPageFiltersRequest {
  projectSlug: string
  onlyTemplates?: boolean
  includeTemplate?: boolean
}

export interface GetPageFiltersResponse {
  data: {
    type: Array<{
      key: PageType
      count: number
    }>
    funnel: Array<{
      key: string | null
      name: string | null
      count: number
    }>
  }
}

export interface GetChangeFaviconSignedUrlRequest {
  projectSlug: string
  pageSlug: string
  mimetype: string
  file: File
}

export interface ChangeFaviconRequest {
  signedUrl: string
  file: File
}

export interface GetSeoImageUrlRequest {
  projectSlug: string
  pageSlug: string
  file: File
}

export interface ChangeSeoImageRequest {
  signedUrl: string
  file: File
}

export interface RemoveSeoImageRequest {
  projectSlug: string
  pageSlug: string
}

export interface PackImageRequest {
  projectSlug: string
  pageSlug: string
  file: File
}

export interface ThumbnailRequest {
  projectSlug: string
  pageSlug: string
  file: File
}

export interface ThumbnailResponse {
  finalUrl: string
  signedUrl: string
}

export interface ShowInfoRequest {
  pageId: string
}

export type TemplatePageType = {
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
  productIds: string[] | null
}

export interface listTemplatesV2Request {
  page: number
  perPage: number
  order?: string
  column?: string
  packName?: string
  isMainPackPage?: boolean
  isTemplate?: boolean
  type?: string[]
  category?: string[]
  tags?: string[]
}

export interface ListTemplatesV2Response {
  data: Array<TemplatePageType>
  meta: {
    countItens: number
    countPages: number
    perPage: number
  }
}
