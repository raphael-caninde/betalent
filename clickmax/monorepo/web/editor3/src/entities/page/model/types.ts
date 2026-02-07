export interface Page {
  id: string
  domainName: string
  name: string
  slug: string
  seoName: string | null
  seoDescription: string | null
  seoKeyWords: string | null
  projectSlug: string
  projectId: string
  favIconUrl: string | null
  ogImageUrl: string | null
  isSearchEnginesEnabled?: boolean
  socialMediaShareCompanyName: string | null
  socialMediaShareTitle: string | null
  socialMediaShareDescription: string | null
  domainId: string
  funnelId?: string
  published?: boolean
  configs?: {
    formRedirectUrl?: string
    whatsapp?: {
      number?: string
      message?: string
      iconUrl?: string
      position?: string
    }
    meta?: {
      trackingId?: string
      token?: string
      accessEvent?: string
      testEventCode?: string
      formConversionEvent?: string
    }
    googleAnalytics?: {
      trackingId?: string
    }
    googleTagManager?: {
      trackingId?: string
    }
    codeName?: string
    code?: string
    isFormDataEncryptionEnabled?: boolean
    isSSLEnabled?: boolean
    isImageOptimizationEnabled?: boolean
    isJSOptimizationEnabled?: boolean
    isCSSOptimizationEnabled?: boolean
    isHTMLOptimizationEnabled?: boolean
    isShimmerEffectEnabled?: boolean
    isLazyLoadingEnabled?: boolean
  }
}
