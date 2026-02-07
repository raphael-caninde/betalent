import { proxy } from 'valtio'
import { userActions, userStore } from './ducks/user'
import { loginActions, loginStore } from './ducks/login'
import { modalActions, modalStore } from './ducks/modal'
import { drawerActions, drawerStore } from './ducks/drawer'
import { funnelActions, funnelStore } from './ducks/funnel'
import { filterActions, filterStore } from './ducks/filter'
import { pageActions, pageStore } from './ducks/page'
import { funnelEditorActions, funnelEditorStore } from './ducks/funnelEditor'
import { projectActions, projectStore } from './ducks/project'
import { domainActions, domainStore } from './ducks/domain'
import { cloakerActions, cloakerStore } from './ducks/cloaker'
import {
  cloakerFiltersStore,
  cloakerFiltersActions,
} from './ducks/cloakerFilters'
import {
  cloakerOptionsActions,
  cloakerOptionsStore,
} from './ducks/cloakerOptions'
import {
  cloakerSettingsActions,
  cloakerSettingsStore,
} from './ducks/cloakerSettings'
import { cloakerPagesActions, cloakerPagesStore } from './ducks/cloakerPages'
import { toastActions } from './ducks/toast'
import { leadsStore, leadsActions } from './ducks/leads'
import {
  domainSettingsActions,
  domainSettingsStore,
} from './ducks/domainSetting'
import { integrationActions, integrationStore } from './ducks/integration'
import { connectionsActions, connectionsStore } from './ducks/connections'
import { shareFunnelActions, shareFunnelStore } from './ducks/shareFunnel'
import { shareWorkflowActions, shareWorkflowStore } from './ducks/shareWorkflow'
import {
  templateWorkflowActions,
  templateWorkflowStore,
} from './ducks/templateWorkflow'
import { cloakerStepsActions, cloakerStepsStore } from './ducks/cloakerSteps'
import { createCloakerActions, createCloakerStore } from './ducks/createCloaker'
import { domainFiltersActions, domainFiltersStore } from './ducks/domainFilters'
import { pageFiltersActions, pageFiltersStore } from './ducks/pageFilters'
import { funnelFiltersActions, funnelFiltersStore } from './ducks/funnelFilters'
import {
  cloakerFiltersListActions,
  cloakerFiltersListStore,
} from './ducks/cloakerFiltersList'
import { elevioActions, elevioStore } from './ducks/elevio'
import { leadsFiltersActions, leadsFiltersStore } from './ducks/leadsFilters'
import {
  webhookFiltersActions,
  webhookFiltersStore,
} from './ducks/webhookFilters'
import { analyticsActions, analyticsStore } from './ducks/analytics'
import { checkoutActions, checkoutStore } from './ducks/checkout'
import {
  projectFiltersActions,
  projectFiltersStore,
} from './ducks/projectFilters'
import { onboardingActions, onboardingStore } from './ducks/onboarding'
import { coursesActions, coursesStore } from './ducks/courses'
import { productActions, productStore } from './ducks/product'
import { sellerActions, sellerStore } from './ducks/seller'
import { salesActions, salesStore } from './ducks/sales'
import { salesFiltersActions, salesFiltersStore } from './ducks/salesFilters'
import { listsActions, listsStore } from './ducks/lists'
import {
  leadsDrawerFiltersActions,
  leadsDrawerFiltersStore,
} from './ducks/leadsDrawerFilters'
import { tagsActions, tagsStore } from './ducks/tags'
import {
  whatsAppEditorActions,
  whatsAppEditorStore,
} from './ducks/whatsAppEditor'
import {
  whatsAppMessageActions,
  whatsAppMessageStore,
} from './ducks/whatsAppMessage'
import { emailMessageActions, emailMessageStore } from './ducks/emailMessage'
import { emailSettingsActions, emailSettingsStore } from './ducks/emailSettings'
import { messageActions, messageStore } from './ducks/message'
import { workflowActions, workflowStore } from './ducks/workflow'
import { membersAreaActions, membersAreaStore } from './ducks/membersArea'
import { affiliatesActions, affiliatesStore } from './ducks/affiliates'
import {
  affiliatesConfigsActions,
  affiliatesConfigsStore,
} from './ducks/affiliatesConfigs'
import { marketplaceActions, marketplaceStore } from './ducks/marketplace'
import {
  leadsControllersActions,
  leadsControllersStore,
} from './ducks/leadsControllers'
import {
  marketplaceFiltersActions,
  marketplaceFiltersStore,
} from './ducks/marketplaceFilters'
import {
  affiliateFiltersActions,
  affiliateFiltersStore,
} from './ducks/affiliateFilters'
import { kycActions, kycStore } from './ducks/kyc'
import {
  myAffiliateFiltersActions,
  myAffiliateFiltersStore,
} from './ducks/myAffiliateFilters'
import {
  workflowFiltersActions,
  workflowFiltersStore,
} from './ducks/workflowFilters'
import {
  workflowDrawerFiltersActions,
  workflowDrawerFiltersStore,
} from './ducks/workflowDrawerFilters'
import {
  messageFiltersActions,
  messageFiltersStore,
} from './ducks/messageFilters'
import { assetsActions, assetsStore } from './ducks/assets'
import {
  templatePageFiltersActions,
  templatePageFiltersStore,
} from './ducks/templatePageFilters'

export const globalStore = proxy({
  user: userStore,
  login: loginStore,
  project: projectStore,
  modal: modalStore,
  drawer: drawerStore,
  funnel: funnelStore,
  cloaker: cloakerStore,
  filter: filterStore,
  page: pageStore,
  funnelEditor: funnelEditorStore,
  domain: domainStore,
  domainSettings: domainSettingsStore,
  cloakerFilters: cloakerFiltersStore,
  cloakerOptions: cloakerOptionsStore,
  cloakerSettings: cloakerSettingsStore,
  cloakerPages: cloakerPagesStore,
  leads: leadsStore,
  integration: integrationStore,
  connections: connectionsStore,
  shareFunnel: shareFunnelStore,
  shareWorkflow: shareWorkflowStore,
  templateWorkflow: templateWorkflowStore,
  cloakerSteps: cloakerStepsStore,
  createCloaker: createCloakerStore,
  domainFilters: domainFiltersStore,
  cloakerFilterList: cloakerFiltersListStore,
  funnelFilters: funnelFiltersStore,
  pageFilters: pageFiltersStore,
  projectFilters: projectFiltersStore,
  leadsFilters: leadsFiltersStore,
  webhookFilters: webhookFiltersStore,
  elevio: elevioStore,
  analytics: analyticsStore,
  checkout: checkoutStore,
  onboarding: onboardingStore,
  courses: coursesStore,
  product: productStore,
  seller: sellerStore,
  sales: salesStore,
  salesFilters: salesFiltersStore,
  lists: listsStore,
  leadsDrawersFilters: leadsDrawerFiltersStore,
  tags: tagsStore,
  whatsAppEditor: whatsAppEditorStore,
  whatsAppMessage: whatsAppMessageStore,
  emailMessage: emailMessageStore,
  emailSettings: emailSettingsStore,
  message: messageStore,
  messageFilters: messageFiltersStore,
  workflow: workflowStore,
  workflowFilters: workflowFiltersStore,
  workflowDrawerFilters: workflowDrawerFiltersStore,
  affiliates: affiliatesStore,
  affiliatesConfigs: affiliatesConfigsStore,
  marketplace: marketplaceStore,
  marketplaceFilters: marketplaceFiltersStore,
  leadsControllers: leadsControllersStore,
  affiliateFilters: affiliateFiltersStore,
  kyc: kycStore,
  myAffiliateFilters: myAffiliateFiltersStore,
  assets: assetsStore,
  membersArea: membersAreaStore,
  templatePageFilters: templatePageFiltersStore,
})

export const globalActions = proxy({
  modal: modalActions,
  drawer: drawerActions,
  funnel: funnelActions,
  project: projectActions,
  projectFilter: projectFiltersActions,
  filter: filterActions,
  page: pageActions,
  funnelEditor: funnelEditorActions,
  domain: domainActions,
  domainSettings: domainSettingsActions,
  user: userActions,
  login: loginActions,
  cloaker: cloakerActions,
  cloakerOptions: cloakerOptionsActions,
  cloakerSettings: cloakerSettingsActions,
  cloakerPages: cloakerPagesActions,
  cloakerFilters: cloakerFiltersActions,
  toast: toastActions,
  leads: leadsActions,
  integration: integrationActions,
  connections: connectionsActions,
  shareFunnel: shareFunnelActions,
  shareWorkflow: shareWorkflowActions,
  templateWorkflow: templateWorkflowActions,
  cloakerSteps: cloakerStepsActions,
  createCloaker: createCloakerActions,
  domainFilters: domainFiltersActions,
  cloakerFilterList: cloakerFiltersListActions,
  funnelFilter: funnelFiltersActions,
  pageFilter: pageFiltersActions,
  leadsFilter: leadsFiltersActions,
  webhookFilter: webhookFiltersActions,
  elevio: elevioActions,
  analytics: analyticsActions,
  checkout: checkoutActions,
  onboarding: onboardingActions,
  courses: coursesActions,
  product: productActions,
  seller: sellerActions,
  sales: salesActions,
  salesFilters: salesFiltersActions,
  lists: listsActions,
  leadsDrawerFilters: leadsDrawerFiltersActions,
  tags: tagsActions,
  whatsAppEditor: whatsAppEditorActions,
  whatsAppMessage: whatsAppMessageActions,
  emailMessage: emailMessageActions,
  emailSettings: emailSettingsActions,
  message: messageActions,
  messageFilters: messageFiltersActions,
  workflow: workflowActions,
  workflowFilters: workflowFiltersActions,
  workflowDrawerFilters: workflowDrawerFiltersActions,
  affiliates: affiliatesActions,
  affiliatesConfigs: affiliatesConfigsActions,
  marketplace: marketplaceActions,
  marketplaceFilters: marketplaceFiltersActions,
  leadsControllers: leadsControllersActions,
  affiliateFilters: affiliateFiltersActions,
  kyc: kycActions,
  myAffiliateFilters: myAffiliateFiltersActions,
  assets: assetsActions,
  membersArea: membersAreaActions,
  templatePageFilters: templatePageFiltersActions,
})
