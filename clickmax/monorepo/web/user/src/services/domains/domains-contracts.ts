export type Domain = {
  id: string
  ownerId: string
  projectId: string
  pageId: string | null
  name: string
  status: 'connected' | 'disconnected' | 'connecting'
  origin: string
  reseller: boolean
  options: Options
  createdAt: string
  projectName: string
  projectSlug: string
  domainName: string | null
  pageProjectId: string | null
  pageName: string | null
  pageSlug: string | null
  page: Page
}

type Page = {
  id: string | null
  projectId: string | null
  name: string | null
  slug: string | null
  imageUrl: string
}

export type Whatsapp = {
  iconUrl: string
  message: string
  number: string
  position: string
}

type Options = {
  hasMetaTiktok: boolean
  hasMetaTaboola: boolean
  hasMetaTwitter: boolean
  hasMetaFacebook: boolean
  hasMetaGoogleAds: boolean
  hasMetaPinterest: boolean
  hasMetaGoogleAnalytics: boolean
  ip: boolean
  scripts: string
  scriptsHead: string
  privacy: string
  cookies: string
  terms: string
  metaTiktok: string
  metaTaboola: string
  metaTwitter: string
  metaFacebook: string
  metaGoogleAds: string
  metaPinterest: string
  metaGoogleAnalytics: string
  whatsapp: Whatsapp
}

export type DomainsListResponse = {
  meta: {
    countItens: number
    countPages: number
    perPage: string
  }
  data: Domain[]
}

export type DomainFiltersResponse = {
  data: {
    origin: Array<{
      key: string
      count: number
    }>
    project: Array<{
      key: string
      name: string
      count: number
    }>
    status: Array<{
      key: string
      count: number
    }>
  }
}

export type DomainResponse = {
  domain: Domain
}
