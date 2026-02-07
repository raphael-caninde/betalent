import type { Domain } from '../domains/domains-contracts'

export type Meta = {
  countItens: number
  countPages: number
  perPage: number
}

export interface Project {
  active: boolean
  id: string
  imageIconUrl?: string
  name: string
  slug: string
}

export type Funnel = {
  name: string
  projectSlug: string
  path: string
}

export type Page = {
  name: string
  slug: string
}

export type CreateProjectResponse = {
  project: Project
  domain: Domain
}

export type FiltersProjectResponse = {
  projects: Project[]
}

export type ProjectFunnelsResponse = {
  data: Funnel[]
  meta: Meta
}
