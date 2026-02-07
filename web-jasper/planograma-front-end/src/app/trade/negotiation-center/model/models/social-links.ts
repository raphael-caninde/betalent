export type SocialLinkType = 'facebook' | 'instagram' | 'site' | 'tiktok' | 'linkedin' | 'outros'

export interface SocialLink {
  id: string
  link: string
  type: SocialLinkType
  isCanceled: boolean
  createdAt?: string
}

export interface SocialLinkCreate {
  link: string
  type: string
}

export interface SocialLinkUpdate {
  link?: string
  type?: string
  isCanceled?: boolean
}

export interface SocialLinkQueryParams {
  currentPage?: number
  perPage?: number
  search?: string
  orderBy?: string
  orderDirection?: string
  page?: number
}

export function socialLinkFromJson(json: Record<string, any>): SocialLink {
  return {
    id: json.id,
    link: json.link,
    type: json.type,
    isCanceled: json.is_canceled,
    createdAt: json.created_at
  }
}
