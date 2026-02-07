import { usePathname, useSearchParams } from 'next/navigation'

export default function useRouter () {
  const _pathname = usePathname()

  const searchParams = useSearchParams()

  const isDomains = /\/domains/.test(_pathname)

  const isDomainsTerms = /\/domains\/[a-zA-Z0-9_-]+\/terms/.test(_pathname)

  const isFunnels = /\/funnels/.test(_pathname)

  const isCloakers = /\/cloakers/.test(_pathname)

  const isPages = /\/pages/.test(_pathname)

  const isAutomations = /\/automations/.test(_pathname)

  const isMessages = /\/automations\/messages/.test(_pathname)

  const isArchived = /\/automations\/archived/.test(_pathname)

  const isTemplates = /\/automations\/templates/.test(_pathname)

  const isIntegrations = /\/integrations/.test(_pathname)

  const isLeads = /\/leads/.test(_pathname)

  const isTeams = /\/teams/.test(_pathname)

  const isProfile = /\/profile/.test(_pathname)

  const isPayments = /\/profile\/payments/.test(_pathname)

  const isSeller = /\/profile\/seller/.test(_pathname)

  const isCards = /\/profile\/cards/.test(_pathname)

  const isPans = /\/profile\/plans/.test(_pathname)

  const isPackages = /\/profile\/packages/.test(_pathname)

  const isWallet = /\/profile\/wallet/.test(_pathname)

  const isHelp = /\/help/.test(_pathname)

  const isCloakersFilters = /\/cloakers\/[a-zA-Z0-9_-]+\/filters/.test(
    _pathname
  )

  const isCloakerNeutralPage = /\/cloakers\/[a-zA-Z0-9_-]+\/neutral-page/.test(
    _pathname
  )

  const isCloakerAdvertisingPage =
    /\/cloakers\/[a-zA-Z0-9_-]+\/advertising-page/.test(_pathname)

  const isFunnelEditor =
    /\/projects\/[a-zA-Z0-9_-]+\/funnels\/[a-zA-Z0-9_-]+\/editor/.test(
      _pathname
    )

  const isPageEditor =
    /\/projects\/[a-zA-Z0-9_-]+\/pages\/[a-zA-Z0-9_-]+\/editor/.test(_pathname)

  const isPagePreview =
    /\/projects\/[a-zA-Z0-9_-]+\/pages\/[a-zA-Z0-9_-]+\/preview/.test(_pathname)

  const isPageSeo = /\/pages\/[a-zA-Z0-9_-]+\/seo/.test(_pathname)

  const isPageScript = /\/pages\/[a-zA-Z0-9_-]+\/script/.test(_pathname)

  const isDomainsConnections = /\/domains\/[a-zA-Z0-9_-]+\/connections/.test(
    _pathname
  )

  const isDomainsScripts = /\/domains\/[a-zA-Z0-9_-]+\/scripts/.test(_pathname)

  const isImportFunnel = /\/import-funnel/.test(_pathname)

  const isImportWorkflow = /\/import-automation/.test(_pathname)

  const isOffer = /\/offer/.test(_pathname)

  const isProjects = /\/projects/.test(_pathname)

  const isProjectsAffiliated = /\/projects\/affiliated/.test(_pathname)

  const isRegisterAffiliate = /\/register-affiliate/.test(_pathname)

  const isProjectData = /\/projects\/[a-zA-Z0-9_-]+\/edit\/data/.test(_pathname)

  const isProjectDomains = /\/projects\/[a-zA-Z0-9_-]+\/edit\/domains/.test(
    _pathname
  )

  const isProjectDashboard = /\/projects\/[a-zA-Z0-9_-]+\/edit\/dashboard/.test(
    _pathname
  )

  const isProjectAffiliatesSettings =
    /\/projects\/[a-zA-Z0-9_-]+\/affiliates/.test(_pathname)

  const isPageSettingsScript = /\/pages\/[a-zA-Z0-9_-]+\/script/.test(_pathname)

  const isPageSettingsSEO = /\/pages\/[a-zA-Z0-9_-]+\/seo/.test(_pathname)

  const isDashboard = /\/dashboard/.test(_pathname)

  const isAffiliates = /\/affiliates/.test(_pathname)

  const isMyAffiliates = /\/affiliates\/my-affiliates/.test(_pathname)

  const isAffiliatesRequests = /\/affiliates\/affiliates-requests/.test(
    _pathname
  )

  const isSales = /\/sales/.test(_pathname)

  const isExternalProduct = /\/sales\/external/.test(_pathname)

  const isLeadsList = /\/leads\/lists/.test(_pathname)

  const isTags = /\/leads\/tags/.test(_pathname)

  const isCampaignsEmail = /\/leads\/campaigns\/[a-zA-Z0-9_-]+\/email/.test(
    _pathname
  )

  const isCampaignsWhatsApp =
    /\/leads\/campaigns\/[a-zA-Z0-9_-]+\/whatsapp/.test(_pathname)

  const isCampaignsAutomation =
    /\/leads\/campaigns\/[a-zA-Z0-9_-]+\/automation/.test(_pathname)

  const isCampaignsTelegram =
    /\/leads\/campaigns\/[a-zA-Z0-9_-]+\/telegram/.test(_pathname)

  const isWorkflowEditor =
    /\/projects\/[a-zA-Z0-9_-]+\/automations\/[a-zA-Z0-9_-]+\/editor/.test(
      _pathname
    )

  const isMemberArea = /\/members-area/.test(_pathname)

  const isCreateModule =
    /\/members-area\/[a-zA-Z0-9_-]+\/course\/[a-zA-Z0-9_-]+\/modules\/create/.test(
      _pathname
    )

  const isCourseListMembersArea =
    /\/members-area\/[a-zA-Z0-9_-]+\/course\/list/.test(_pathname)

  const isUserListMembersArea =
    /\/members-area\/[a-zA-Z0-9_-]+\/users-list/.test(_pathname)

  const isThemeMembersArea =
    /\/members-area\/[a-zA-Z0-9_-]+\/course\/theme/.test(_pathname)

  const isConfigurationMembersArea =
    /\/members-area\/[a-zA-Z0-9_-]+\/course\/configuration/.test(_pathname)

  const isDetailCourse =
    /\/members-area\/[a-zA-Z0-9_-]+\/course\/detail(?:\/[a-zA-Z0-9_-]+)?\/?$/.test(
      _pathname
    )
  const isWorkflowEditorImport =
    /\/projects\/[a-zA-Z0-9_-]+\/automations\/[a-zA-Z0-9_-]+\/import/.test(
      _pathname
    )

  const isMarketplace = /\/marketplace/.test(_pathname)

  const isPartner = /\/partner/.test(_pathname)

  const isLogin = /\/login/.test(_pathname)

  const isAssets = /\/assets/.test(_pathname)

  return {
    pathname: _pathname,
    searchParams,
    isDomains: isProjectDomains ? false : isDomains,
    isDomainsTerms,
    isFunnels,
    isAutomations,
    isMessages,
    isArchived,
    isTemplates,
    isCloakers,
    isPages: isCloakers ? false : isPages,
    isIntegrations,
    isLeads,
    isTeams,
    isProfile,
    isPayments,
    isHelp,
    isCloakersFilters,
    isCloakerNeutralPage,
    isCloakerAdvertisingPage,
    isFunnelEditor,
    isPageEditor,
    isPagePreview,
    isPageSeo,
    isPageScript,
    isDomainsConnections,
    isImportFunnel,
    isImportWorkflow,
    isOffer,
    isDomainsScripts,
    isProjectData,
    isProjectDomains,
    isPageSettingsScript,
    isPageSettingsSEO,
    isDashboard,
    isProjectDashboard,
    isSeller,
    isSales,
    isWallet,
    isLeadsList,
    isCampaignsEmail,
    isCampaignsWhatsApp,
    isCampaignsAutomation,
    isTags,
    isCampaignsTelegram,
    isExternalProduct,
    isCards,
    isPans,
    isPackages,
    isWorkflowEditor,
    isMemberArea,
    isCreateModule,
    isCourseListMembersArea,
    isUserListMembersArea,
    isThemeMembersArea,
    isConfigurationMembersArea,
    isAffiliates,
    isMyAffiliates,
    isWorkflowEditorImport,
    isProjects,
    isProjectsAffiliated,
    isRegisterAffiliate,
    isProjectAffiliatesSettings,
    isAffiliatesRequests,
    isMarketplace,
    isPartner,
    isDetailCourse,
    isLogin,
    isAssets,
  }
}
