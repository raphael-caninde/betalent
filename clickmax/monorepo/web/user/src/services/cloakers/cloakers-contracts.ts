import type { platformTypes } from '@/constants/platform-types'

export type Cloaker = {
  id: string
  projectId: string
  domainId: string
  name: string
  route: string
  active: boolean
  filters: {
    blockedOS: string[]
    blockedIPs: string[]
    blockedBrowsers: string[]
    blockedCountries: string[]
    blockedPlatforms: string[]
  }
  neutralPageType: string
  neutralPageUrl: string
  neutralPageId: string
  adPageType: string
  adPageUrl: string
  adPageId: string
  options: {
    blockWithoutUTM: boolean
    disableBackButton: boolean
    disableRightClick: boolean
    replaceBackButtonUrl: null | undefined | string
    clicksToForceNeutralPageUpTo: number
    fixDestinationLinkForRepeatedHits: boolean
  }
  createdAt: string
  updatedAt: string
  projectSlug: string
  domainName: string
  totalCloakersCount: number
  cloakersAllowed: number
  cloakersBlocked: number
  url?: string
}

export type CloakersListResponse = {
  meta: {
    countItens: number
    countPages: number
    perPage: string
  }
  data: Cloaker[]
}

export type CloakersListRequest = {
  projectSlug: string
  page: number
  perPage: number
  column?: string
  order?: string
  status?: string
}

export type CloakersTrafficsRequest = {
  page: number
  perPage: number
  projectSlug: string
  cloakerRoute: string
}

export type CloakersShowRequest = {
  projectSlug: string
  cloakerRoute: string
}

export type PlatformType = (typeof platformTypes)[number]

export interface CloakerPayload {
  projectSlug: string
  cloakerRoute: string
  name: string
  domainId: string
  route: string
  neutralPageType: string
  neutralPageId: string | null
  neutralPageUrl: string | null
  clicks: boolean
  adPageType: string
  adPageId: string | null
  adPageUrl: string | null
  options: {
    clicksToForceNeutralPageUpTo: number
    blockWithoutUTM: boolean
    disableBackButton: boolean
    disableBackButtonOriginal: boolean
    replaceBackButtonUrl: string | null
    disableRightClick: boolean
    fixDestinationLinkForRepeatedHits: boolean
  }
  filters: {
    blockedOS: PlatformType[]
    blockedBrowsers: string[]
    blockedCountries: string[]
    blockedIPs: string[]
    blockedPlatforms: string[]
  }
  active: boolean
}

export interface CloakerFilterResponse {
  data: {
    status: {
      key: boolean
      count: number
    }[]
  }
}

export type EditCloaker = {
  id?: string
  projectId?: string
  domainId: string
  name: string
  route: string
  active: boolean
  filters: {
    blockedOS: string[]
    blockedIPs: string[]
    blockedBrowsers: string[]
    blockedCountries: string[]
    blockedPlatforms: string[]
  }
  neutralPageType: string
  neutralPageUrl: string
  neutralPageId: string
  adPageType: string
  adPageUrl: string
  adPageId: string
  options: {
    blockWithoutUTM: boolean
    disableBackButton: boolean
    disableRightClick: boolean
    replaceBackButtonUrl: undefined | null | string
    clicksToForceNeutralPageUpTo: number
    fixDestinationLinkForRepeatedHits: boolean
  }
  createdAt?: string
  updatedAt?: string
  projectSlug?: string
  domainName?: string
  totalCloakersCount?: number
  cloakersAllowed?: number
  cloakersBlocked?: number
  url?: string
}
