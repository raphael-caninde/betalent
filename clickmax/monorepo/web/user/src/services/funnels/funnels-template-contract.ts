import type { Funnel } from './funnels-contract'

export type Meta = {
  countItens: number
  countPages: number
  perPage: number
}

export type ShowFunnelTemplateReponse = {
  data: Funnel
}

export type ShowTemplateFunnelRequest = {
  funnelSlug: string
}

export type ShowTemplateFunnelResponse = {
  funnel: Funnel
}

export type ListTemplateFunnelsRequest = {
  projectSlug: string
}

export type ListTemplateFunnelsResponse = {
  meta: Meta
  data: Array<Funnel>
}
