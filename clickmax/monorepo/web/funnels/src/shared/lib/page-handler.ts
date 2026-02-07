import copy from 'copy-to-clipboard'
import { appToast } from '@/shared/ui/toast'
import { getFunnelQueryParams, getPlatformParams } from './query-params'

const navigateTo = (url: string) => {
  window.open(url, '_blank', 'noopener noreferrer')
}

const navigateToSameTab = (url: string) => {
  window.location.href = url
}

export const navigateToExternalPage = (pageUrl: string | undefined) => {
  if (!pageUrl) {
    return
  }

  navigateTo(pageUrl)
}

export const navigateToPreview = (pageUrl: string | undefined) => {
  if (!pageUrl) {
    return
  }

  navigateTo(`https://${pageUrl}?preview=true`)
}

export const navigateToPage = (pageUrl: string | undefined) => {
  if (!pageUrl) {
    return
  }

  navigateTo(`https://${pageUrl}`)
}

export const navigateToEditPage = (
  pageSlug: string | undefined,
  projectSlug: string | undefined,
) => {
  if (!pageSlug && !projectSlug) {
    return
  }
  const { newPlatform } = getPlatformParams()
  const { funnelPath } = getFunnelQueryParams()

  if (newPlatform) {
    navigateTo(
      `${import.meta.env.VITE_USER_BASE_URL}/-/creator/pages/${projectSlug}/${pageSlug}/editor?funnelSlug=${funnelPath}`,
    )
  } else {
    navigateTo(
      `${import.meta.env.VITE_PLATFORM_BASE_URL}/projects/${projectSlug}/pages/${pageSlug}/editor`,
    )
  }
}

export const navigateToAutomation = (projectSlug: string | undefined) => {
  if (!projectSlug) {
    return
  }

  navigateToSameTab(`${import.meta.env.VITE_PLATFORM_BASE_URL}/projects/${projectSlug}/automations`)
}

export const handleCopyPageLink = (
  pageUrl: string | undefined,
  successMsg: string,
  errorMsg: string,
) => {
  if (!pageUrl) {
    return
  }

  const success = copy(pageUrl)
  if (!success) {
    appToast.error({ title: errorMsg })
    return
  }
  appToast.success({
    title: successMsg,
  })
}

export const formatFunnelPageUrl = (
  page?: { domainName?: string; slug?: string },
  funnel?: { path?: string },
): string => {
  const domainName = page?.domainName || ''
  const path = funnel?.path || ''
  const slug = page?.slug || ''

  return `${domainName}/${path}/${slug}`
}
