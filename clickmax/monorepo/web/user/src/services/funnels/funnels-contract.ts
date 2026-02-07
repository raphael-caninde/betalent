export type Meta = {
  countItens: number
  countPages: number
  perPage: number
}

export interface Funnel {
  active: boolean
  category?: string
  course?: string
  createdAt: string
  description?: string
  domainId?: string
  domainName?: string
  id: string
  imageUrl?: string
  name: string
  slug?: string
  originalId?: string
  pageCount: number
  pageViewCount: number
  path: string
  productIds: string[]
  projectId: string
  projectName: string
  projectSlug: string
  sharedAt?: string
  sharedInfo?: string
  sharedName?: string
  showVideos: boolean
  startNodeId?: string
  steps: number
  template: boolean
  testMode: boolean
  timesShared: number
  token?: string
  type?: string
  uniquePageViewCount: number
  uniqueShare: boolean
  updatedAt?: string
  url?: string
  videos?: string[]
  publishTemplate: boolean
  canDelete?: boolean
}

export type AnalyticsFunnelRequest = {
  projectSlug: string
}

export type AnalyticsFunnelResponse = {
  data: {
    absolutes: {
      revenue: number
      sales: number
      uniqueViews: number
    }
  }
}

export type ListFunnelRequest = {
  projectSlug: string
  page: number
  perPage: number
  column?: string
  order?: string
  type?: string
  name?: string
}

export type ListFunnelResponse = {
  meta: Meta
  data: Array<Funnel>
}

export type CreateFunnelRequest = {
  projectSlug: string
  data: {
    active: boolean
    category: string
    description: string
    domainId: string
    name: string
    path: string
    publishTemplate: boolean
    showVideos: boolean
    steps: number
    type?: string
    productId?: string
    templateId?: string
  }
}

export type CreateFunnelResponse = {
  funnel: Funnel
}

export type EditFunnelRequest = {
  projectSlug: string
  funnelSlug: string
  data: Funnel
}

export type EditFunnelResponse = {
  data: Funnel
}

export type ShowFunnelRequest = {
  projectSlug: string
  funnelSlug: string
}

export type ShowFunnelResponse = {
  funnel: Funnel
}

export type DuplicateFunnelRequest = {
  projectSlug: string
  funnel: Funnel
}

export type DeleteFunnelRequest = {
  projectSlug: string
  funnelSlug: string
}
