import { useLocation, useParams } from '@tanstack/react-router'
import StorageKeys from '@/constants/storage-keys'

export default function useRouterHook() {
  const location = useLocation()

  const params = useParams({ strict: false })

  const orgSlug = params?.org || '-'
  const pageSlug = params?.pageSlug
  const templateId = params?.templateId
  const productId = params?.productId || '-'
  const funnelId = params?.funnelId || '-'
  const funnelSlug = params?.funnelSlug || '-'
  const automationId = params?.automationId || '-'
  const subscriptionId = params?.subscriptionId || '-'
  const folderId = params?.folderId
  const listId = params?.listId as string
  const leadId = params?.leadId as string
  const saleId = params?.saleId as string
  const integrationId = params?.integrationId as string
  const messageId = params?.messageId as string
  const projectSlug = localStorage.getItem(StorageKeys.CLICKMAX_DEFAULT_PROJECT_SLUG) || '-'
  const projectId = localStorage.getItem(StorageKeys.CLICKMAX_DEFAULT_PROJECT_ID) || '-'

  const _pathname = location.pathname

  const searchParams = location.search

  const isWelcome = /[a-zA-Z0-9_-]\/welcome/.test(_pathname)

  const isSettings = /[a-zA-Z0-9_-]\/settings/.test(_pathname)
  const isSettingsProfile = /[a-zA-Z0-9_-]\/settings\/profile/.test(_pathname)

  const isProfile = /[a-zA-Z0-9_-]\/settings\/profile/.test(_pathname)

  const isDomains = /[a-zA-Z0-9_-]\/creator\/domains/.test(_pathname)

  const isPlanCancellation = /[a-zA-Z0-9_-]\/plan-cancellation/.test(_pathname)

  const isOverview = /\/creator\/overview/.test(_pathname)

  const isCloakers = /[a-zA-Z0-9_-]\/settings\/cloakers/.test(_pathname)

  const isProject = /[a-zA-Z0-9_-]\/settings\/projects/.test(_pathname)

  const isTriggers = /[a-zA-Z0-9_-]\/settings\/triggers/.test(_pathname)

  const isWhatsappTriggers = /[a-zA-Z0-9_-]\/settings\/triggers\/whatsapp/.test(_pathname)

  const isEmailTriggers = /[a-zA-Z0-9_-]\/settings\/triggers\/email/.test(_pathname)

  const isMobile = /[a-zA-Z0-9_-]\/settings\/mobile-access/.test(_pathname)

  const isLinkCutter = /[a-zA-Z0-9_-]\/settings\/link-cutter/.test(_pathname)

  const isKyc = /[a-zA-Z0-9_-]\/kyc/.test(_pathname)

  const isAccountMessages = /[a-zA-Z0-9_-]\/settings\/account-messages/.test(_pathname)

  const isSeller = /[a-zA-Z0-9_-]\/sales\/seller/.test(_pathname)
  const isAccountSeller = /[a-zA-Z0-9_-]\/account\/seller/.test(_pathname)

  const isDomainsTerms = /\/creator\/domains\/[a-zA-Z0-9_-]+\/terms/.test(_pathname)

  const isFunnels = /\/funnels/.test(_pathname)

  const isPages = /\/pages/.test(_pathname)

  const isAutomations =
    /\/automations/.test(_pathname) || /\/automation\/[a-zA-Z0-9_-]/.test(_pathname)

  const isMessages = /\/messages/.test(_pathname) || /\/message\/[a-zA-Z0-9_-]/.test(_pathname)

  const isWhatsapp = /\/creator\/messages\/whatsapp/.test(_pathname)

  const isEmail = /\/creator\/messages\/email/.test(_pathname)

  const isTemplates =
    /creator\/templates/.test(_pathname) || /creator\/template\/[a-zA-Z0-9_-]/.test(_pathname)

  const isIntegrations = /[a-zA-Z0-9_-]\/integrations/.test(_pathname)

  const isIntegrationExplore = /[a-zA-Z0-9_-]\/integrations\/explore/.test(_pathname)

  const isLeads = /[a-zA-Z0-9_-]\/leads/.test(_pathname)

  const isCommunity = /[a-zA-Z0-9_-]\/community/.test(_pathname)

  const isTeams = /\/teams/.test(_pathname)

  const isPayments = /\/profile\/payments/.test(_pathname)

  const isCards = /\/profile\/cards/.test(_pathname)

  const isPans = /\/profile\/plans/.test(_pathname)

  const isPackages = /\/profile\/packages/.test(_pathname)

  const isWallet = /\/sales\/wallet/.test(_pathname)

  const isAccountWallet = /[a-zA-Z0-9_-]\/account\/wallet/.test(_pathname)

  const isMySignatures = /\/sales\/my-signatures/.test(_pathname)

  const isHelp = /\/help/.test(_pathname)

  const isCloakersFilters = /\/cloakers\/[a-zA-Z0-9_-]+\/filters/.test(_pathname)

  const isCloakerNeutralPage = /\/cloakers\/[a-zA-Z0-9_-]+\/neutral-page/.test(_pathname)

  const isCloakerAdvertisingPage = /\/cloakers\/[a-zA-Z0-9_-]+\/advertising-page/.test(_pathname)

  const isFunnelEditor = /\/creator\/funnels\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\/editor/.test(
    _pathname,
  )

  const isAutomationEditor = /\/creator\/automations\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\/editor/.test(
    _pathname,
  )

  const isImportAutomationEditor = /\/import\/automation\/edit\/[a-zA-Z0-9_-]/.test(_pathname)

  const isPagePreview = /\/projects\/[a-zA-Z0-9_-]+\/pages\/[a-zA-Z0-9_-]+\/preview/.test(_pathname)

  const isPageSeo = /\/pages\/[a-zA-Z0-9_-]+\/seo/.test(_pathname)

  const isPageScript = /\/pages\/[a-zA-Z0-9_-]+\/script/.test(_pathname)

  const isDomainsConnections = /\/creator\/domains\/[a-zA-Z0-9_-]+\/connections/.test(_pathname)

  const isDomainsScripts = /\/creator\/domains\/[a-zA-Z0-9_-]+\/scripts/.test(_pathname)

  const isImportFunnel = /\/import-funnel/.test(_pathname)

  const isImport = /\/import/.test(_pathname)

  const isProjects = /\/projects/.test(_pathname)
  const isMyProjects = /\/creator\/projects\/my-projects/.test(_pathname)
  const isImportedProjects = /\/creator\/projects\/imported/.test(_pathname)
  const isProjectViewerImport = /\/import\/project\/[a-zA-Z0-9_-]/.test(_pathname)

  const isAssets = /\/projects\/[a-zA-Z0-9_-]+\/assets/.test(_pathname)

  const isAffiliation = /\/projects\/[a-zA-Z0-9_-]+\/affiliation/.test(_pathname)

  const isCreator = /\/creator/.test(_pathname)

  const isProjectsAffiliated = /\/projects\/affiliated/.test(_pathname)

  const isRegisterAffiliate = /\/register-affiliate/.test(_pathname)

  const isProjectData = /\/projects\/[a-zA-Z0-9_-]+\/edit\/data/.test(_pathname)

  const isProjectDomains = /\/projects\/[a-zA-Z0-9_-]+\/edit\/domains/.test(_pathname)

  const isProjectDashboard = /\/projects\/[a-zA-Z0-9_-]+\/edit\/dashboard/.test(_pathname)

  const isProducts = /[a-zA-Z0-9_-]+\/products/.test(_pathname)

  const isMyProducts = /[a-zA-Z0-9_-]+\/products\/my-products/.test(_pathname)

  const isEditProduct = /[a-zA-Z0-9_-]+\/products\/product/.test(_pathname)

  const isAffiliates = /[a-zA-Z0-9_-]+\/products\/affiliates/.test(_pathname)

  const isMyAffiliates = /[a-zA-Z0-9_-]+\/products\/my-affiliates/.test(_pathname)

  const isMarketplace = /[a-zA-Z0-9_-]+\/products\/marketplace/.test(_pathname)

  const isMemberArea = /[a-zA-Z0-9_-]+\/products\/member-area/.test(_pathname)

  const isProjectAffiliatesSettings = /\/projects\/[a-zA-Z0-9_-]+\/affiliates/.test(_pathname)

  const isPageSettingsScript = /\/pages\/[a-zA-Z0-9_-]+\/edit-page\/script/.test(_pathname)

  const isPageSettingsSEO = /\/pages\/[a-zA-Z0-9_-]+\/edit-page\/seo/.test(_pathname)

  const isDashboard = /\/dashboard/.test(_pathname)

  const isAffiliatesRequests = /[a-zA-Z0-9_-]+\/products\/affiliation-requests/.test(_pathname)

  const isSales = /[a-zA-Z0-9_-]\/sales/.test(_pathname)

  const isSalesMySales = /[a-zA-Z0-9_-]\/sales\/my-sales/.test(_pathname)

  const isOrderBumps = /[a-zA-Z0-9_-]\/sales\/my-sales\/[a-zA-Z0-9_-]+\/order-bumps/.test(_pathname)

  const isBuyer = /[a-zA-Z0-9_-]\/sales\/my-sales\/[a-zA-Z0-9_-]+\/buyer/.test(_pathname)

  const isTracking = /[a-zA-Z0-9_-]\/sales\/my-sales\/[a-zA-Z0-9_-]+\/tracking/.test(_pathname)

  const isExternalProduct = /\/sales\/my-sales\/external/.test(_pathname)

  const isLeadsList = /\/leads\/lists/.test(_pathname)

  const isTags = /\/leads\/tags/.test(_pathname)

  const isCampaignsEmail = /\/leads\/campaigns\/[a-zA-Z0-9_-]+\/email/.test(_pathname)

  const isCampaignsWhatsApp = /\/leads\/campaigns\/[a-zA-Z0-9_-]+\/whatsapp/.test(_pathname)

  const isCampaignsAutomation = /\/leads\/campaigns\/[a-zA-Z0-9_-]+\/automation/.test(_pathname)

  const isCampaignsTelegram = /\/leads\/campaigns\/[a-zA-Z0-9_-]+\/telegram/.test(_pathname)

  const isWorkflowEditor = /\/projects\/[a-zA-Z0-9_-]+\/automations\/[a-zA-Z0-9_-]+\/editor/.test(
    _pathname,
  )

  const isWorkflowEditorImport =
    /\/projects\/[a-zA-Z0-9_-]+\/automations\/[a-zA-Z0-9_-]+\/import/.test(_pathname)

  const isPartner = /\/partner/.test(_pathname)

  const isLogin = /\/login/.test(_pathname)

  const isPageEditor = /\/creator\/pages\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\/editor/.test(_pathname)
  const isProducer = /[a-zA-Z0-9_-]+\/products/.test(_pathname)

  const isCoproducer = /[a-zA-Z0-9_-]+\/products\/coproducer/.test(_pathname)

  const isAffiliated = /[a-zA-Z0-9_-]+\/products\/affiliated/.test(_pathname)

  return {
    pathname: _pathname,
    searchParams,
    isWelcome,
    isDomains: isProjectDomains ? false : isDomains,
    isDomainsTerms,
    isOverview,
    isFunnels,
    isAutomations,
    isMessages,
    isWhatsapp,
    isEmail,
    isTemplates,
    isCloakers,
    isPages: isCloakers ? false : isPages,
    isIntegrations,
    isIntegrationExplore,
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
    isImport,
    isDomainsScripts,
    isProjectData,
    isProjectDomains,
    isPageSettingsScript,
    isPageSettingsSEO,
    isDashboard,
    isProjectDashboard,
    isSeller,
    isAccountSeller,
    isSales,
    isWallet,
    isAccountWallet,
    isMySignatures,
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
    isAffiliates,
    isMyAffiliates,
    isWorkflowEditor,
    isWorkflowEditorImport,
    isCreator,
    isProjects,
    isProjectsAffiliated,
    isRegisterAffiliate,
    isProjectAffiliatesSettings,
    isAffiliatesRequests,
    isMarketplace,
    isPartner,
    isLogin,
    isAssets,
    isProducts,
    isCommunity,
    isSettings,
    isSettingsProfile,
    isSalesMySales,
    orgSlug,
    projectSlug,
    pageSlug,
    projectId,
    isLinkCutter,
    isTracking,
    isAccountMessages,
    isMyProducts,
    isMemberArea,
    templateId,
    isProducer,
    isCoproducer,
    isAffiliated,
    isKyc,
    productId,
    funnelId,
    funnelSlug,
    folderId,
    listId,
    leadId,
    integrationId,
    subscriptionId,
    isEditProduct,
    automationId,
    isAutomationEditor,
    isAffiliation,
    saleId,
    isOrderBumps,
    isBuyer,
    isProject,
    isTriggers,
    isEmailTriggers,
    isWhatsappTriggers,
    messageId,
    isImportAutomationEditor,
    isPlanCancellation,
    isMobile,
    isMyProjects,
    isImportedProjects,
    isProjectViewerImport,
  }
}
