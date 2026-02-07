import type {
  GetPendingRequests2xxDataItem,
  GetProjectAffiliations2xxProjectAffiliationsDataItem,
} from '@clickmax/affiliates-sdk'
import NiceModal from '@ebay/nice-modal-react'
import type { ExceededModalProps } from '@/components/molecules/exceeded-modal'
import type { ImportRedirectModalProps } from '@/components/organisms/automations/import-redirect-modal'
import type { ActiveFunnelModalProps } from '@/components/organisms/funnels/active-modal'
import type { CreateFunnelModalProps } from '@/components/organisms/funnels/create-modal'
import type { DeleteFunnelModalProps } from '@/components/organisms/funnels/delete-modal'
import type { DuplicateFunnelModalProps } from '@/components/organisms/funnels/duplicate-modal'
import type { EditFunnelModalProps } from '@/components/organisms/funnels/edit-modal'
import type { IntegrationsDeleteModalProps } from '@/components/organisms/integrations/delete-modal'
import type { IntegrationInactiveModalProps } from '@/components/organisms/integrations/inactive-modal'
import type { IntegrationsGuideModalProps } from '@/components/organisms/integrations-create/guide-modal'
import type { IntegrationDetailsModalProps } from '@/components/organisms/integrations-show/details-modal'
import type { ImportSharedProjectModalProps } from '@/components/organisms/overview/import-shared-project-modal'
import type { DeletePageModalProps } from '@/components/organisms/pages/delete-modal'
import type { DuplicatePageModalProps } from '@/components/organisms/pages/duplicate-modal'
import type { DeleteFaviconModalProps } from '@/components/organisms/pages/favicon-modal'
import type { PreviewPageModalProps } from '@/components/organisms/pages/preview'
import type { ArchiveOfferModalProps } from '@/components/organisms/products/archice-offer-modal'
import type { EmailSupportModalProps } from '@/components/organisms/products/email-support-modal'
import type { UnarchiveOfferModalProps } from '@/components/organisms/products/unarchice-offer-modal'
import type { AddEntityModalProps } from '@/components/organisms/projects/list/add-entity-modal'
import type { CancelSubscriptionModalProps } from '@/components/organisms/sales/products/cancel-subscription-modal'
import type { RegisterNumberModalProps } from '@/components/organisms/whatsapp/register-number-modal'
import type { MessageMetricsType } from '@/constants/message-metrics'
import type { Cloaker } from '@/services/cloakers/cloakers-contracts'
import type { Assets, Folder } from '@/services/editor/editor-contracts'

export const openDetailsModal = () => NiceModal.show('DetailsModal')

export const closeDetailsModal = () => void NiceModal.hide('DetailsModal')

export const openSupportModal = () => NiceModal.show('SupportModal')

export const closeSupportModal = () => void NiceModal.hide('SupportModal')

export const openTermsModal = () => NiceModal.show('TermsModal')

export const closeTermsModal = () => void NiceModal.hide('TermsModal')

export const openPrivacyModal = () => NiceModal.show('PrivacyModal')

export const closePrivacyModal = () => void NiceModal.hide('PrivacyModal')

export const openDeleteAccountModal = () => NiceModal.show('DeleteAccountModal')

export const closeDeleteAccountModal = () => void NiceModal.hide('DeleteAccountModal')

export const openImportProjectModal = ({ sharedId }: { sharedId: string }) =>
  NiceModal.show('ImportProjectModal', { sharedId })

export const closeImportProjectModal = () => void NiceModal.hide('ImportProjectModal')

export const openDeleteAccountInfoModal = () => NiceModal.show('DeleteAccountInfoModal')

export const closeDeleteAccountInfoModal = () => void NiceModal.hide('DeleteAccountInfoModal')

export const openDeleteAccountWalletModal = () => NiceModal.show('DeleteAccountWalletModal')

export const closeDeleteAccountWalletModal = () => void NiceModal.hide('DeleteAccountWalletModal')

export const openEditImageProfileModal = () => NiceModal.show('EditImageProfileModal')

export const closeEditImageProfileModal = () => void NiceModal.hide('EditImageProfileModal')

export const openImportFunnelModal = () => NiceModal.show('ImportFunnelModal')

export const closeImportFunnelModal = () => void NiceModal.hide('ImportFunnelModal')

export const openImportFunnelModalAccess = () => NiceModal.show('ImportFunnelModalAccess')

export const closeImportFunnelModalAccess = () => void NiceModal.hide('ImportFunnelModalAccess')

export const openImportFunnelModalError = ({ error }: { error?: string }) =>
  NiceModal.show('ImportFunnelModalError', { error })

export const closeImportFunnelModalError = () => void NiceModal.hide('ImportFunnelModalError')

export const openDeleteCreditCardModal = (cardId: string) =>
  NiceModal.show('DeleteCreditCardModal', { cardId })

export const closeDeleteCreditCardModal = () => void NiceModal.hide('DeleteCreditCardModal')

export const openApprovalAffiliationModal = () => NiceModal.show('ApprovalAffiliationModal')

export const closeApprovalAffiliationModal = () => void NiceModal.hide('ApprovalAffiliationModal')

export const openDeleteEmailDomainModal = (domainId: string) =>
  NiceModal.show('DeleteEmailDomainModal', { domainId })

export const closeDeleteEmailDomainModal = () => void NiceModal.hide('DeleteEmailDomainModal')

export const openDeleteDomainModal = (domainId: string, name: string) =>
  NiceModal.show('DeleteDomainModal', { domainId, name })

export const closeDeleteDomainModal = () => void NiceModal.hide('DeleteDomainModal')

export const openUnlinkDomainModal = (domainId: string, pageId: string | null, name: string) =>
  NiceModal.show('UnlinkDomainModal', { domainId, pageId, name })

export const closeUnlinkDomainModal = () => void NiceModal.hide('UnlinkDomainModal')

export const openBindDomainModal = (domainId: string, domainName: string, pageId: string | null) =>
  NiceModal.show('BindDomainModal', { domainId, domainName, pageId })
export const closeBindDomainModal = () => void NiceModal.hide('BindDomainModal')

export const openApplyDomainModal = (
  domainId: string,
  domainName: string,
  projectId: string,
  projectName: string,
) => NiceModal.show('ApplyDomainModal', { domainId, domainName, projectId, projectName })
export const closeApplyDomainModal = () => void NiceModal.hide('ApplyDomainModal')

export const openBankDetailsModal = () => NiceModal.show('BankDetailsModal')
export const closeBankDetailsModal = () => void NiceModal.hide('BankDetailsModal')

export const openActiveCloakerModal = (cloaker: Cloaker) =>
  NiceModal.show('ActiveCloakerModal', { cloaker })

export const closeActiveCloakerModal = () => void NiceModal.hide('ActiveCloackerModal')

export const openInactiveCloakerModal = (cloaker: Cloaker) =>
  NiceModal.show('InactiveCloakerModal', { cloaker })

export const closeInactiveCloakerModal = () => void NiceModal.hide('InactiveCloakerModal')

export const openDeleteCloakerModal = (cloaker: Cloaker) =>
  NiceModal.show('DeleteCloakerModal', { cloaker })

export const closeDeleteCloakerModal = () => void NiceModal.hide('DeleteCloakerModal')

export const openHitListCloakerModal = (cloaker: Cloaker) =>
  NiceModal.show('HitListCloakerModal', { cloaker })

export const closeHitListCloakerModal = () => void NiceModal.hide('HitListCloakerModal')
export const openCancelSubscriptionModal = ({ info }: CancelSubscriptionModalProps) =>
  NiceModal.show('CancelSubscriptionModal', { info })

export const closeCancelSubscriptionModal = () => void NiceModal.hide('CancelSubscriptionModal')

export const openRefundModal = (code: string) => NiceModal.show('RefundModal', { code })

export const closeRefundModal = () => void NiceModal.hide('RefundModal')

export const openEditCommisionModal = (
  affiliate: GetProjectAffiliations2xxProjectAffiliationsDataItem,
) => void NiceModal.show('EditCommisionModal', { affiliate })

export const closeEditCommisionModal = () => void NiceModal.hide('EditCommisionModal')
export const openIntegrationInactiveModal = ({ info }: IntegrationInactiveModalProps) =>
  NiceModal.show('IntegrationInactiveModal', { info })
export const closeIntegrationInactiveModal = () => void NiceModal.hide('IntegrationInactiveModal')

export const openIntegrationActiveModal = ({ info }: IntegrationInactiveModalProps) =>
  NiceModal.show('IntegrationActiveModal', { info })
export const closeIntegrationActiveModal = () => void NiceModal.hide('IntegrationActiveModal')

export const openIntegrationsDeleteModal = ({ info }: IntegrationsDeleteModalProps) =>
  NiceModal.show('IntegrationsDeleteModal', { info })
export const closeIntegrationsDeleteModal = () => void NiceModal.hide('IntegrationsDeleteModal')

export const openIntegrationsGuideModal = ({ selectedPlatform }: IntegrationsGuideModalProps) =>
  NiceModal.show('IntegrationsGuideModal', { selectedPlatform })
export const closeIntegrationsGuideModal = () => void NiceModal.hide('IntegrationsGuideModal')

export const openIntegrationDetailsModal = (info: IntegrationDetailsModalProps) =>
  NiceModal.show('IntegrationDetailsModal', info)
export const closeIntegrationDetailsModall = () => void NiceModal.hide('IntegrationDetailsModal')

export const openDuplicateFunnelModal = (info: DuplicateFunnelModalProps) =>
  NiceModal.show('DuplicateFunnelModal', info)
export const closeDuplicateFunnelModal = () => void NiceModal.hide('DuplicateFunnelModal')

export const openDeleteFunnelModal = (info: DeleteFunnelModalProps) =>
  NiceModal.show('DeleteFunnelModal', info)
export const closeDeleteFunnelModal = () => void NiceModal.hide('DeleteFunnelModal')

export const openCreateFunnelModal = (info: CreateFunnelModalProps) =>
  NiceModal.show('CreateFunnelModal', info)
export const closeCreateFunnelModal = () => void NiceModal.hide('CreateFunnelModal')

export const openEditFunnelModal = (info: EditFunnelModalProps) =>
  NiceModal.show('EditFunnelModal', info)
export const closeEditFunnelModal = () => void NiceModal.hide('EditFunnelModal')

export const openActiveFunnelModal = (info: ActiveFunnelModalProps) =>
  NiceModal.show('ActiveFunnelModal', info)
export const closeActiveFunnelModal = () => void NiceModal.hide('ActiveFunnelModal')

export const openShareFunnelModal = (funnelSlug?: string) =>
  NiceModal.show('ShareFunnelModal', { funnelSlug })
export const closeShareFunnelModal = () => void NiceModal.hide('ShareFunnelModal')

export const openCreateTemplateFunnelModal = () => NiceModal.show('CreateTemplateFunnelModal')
export const closeCreateTemplateFunnelModal = () => void NiceModal.hide('CreateTemplateFunnelModal')

export const openEditTemplateFunnelModal = (info: EditFunnelModalProps) =>
  NiceModal.show('EditTemplateFunnelModal', info)
export const closeEditTemplateFunnelModal = () => void NiceModal.hide('EditTemplateFunnelModal')

export const openDuplicatePageModal = (info: DuplicatePageModalProps) =>
  NiceModal.show('DuplicatePageModal', info)
export const closeDuplicatePageModal = () => void NiceModal.hide('DuplicatePageModal')

export const openDeletePageModal = (info: DeletePageModalProps) =>
  NiceModal.show('DeletePageModal', info)
export const closeDeletePageModal = () => void NiceModal.hide('DeletePageModal')

export const openPreviewPageModal = (info: PreviewPageModalProps) =>
  NiceModal.show('PreviewPageModal', info)
export const closePreviewPageModal = () => void NiceModal.hide('PreviewPageModal')

export const openDeleteFaviconModal = ({ projectSlug, pageSlug }: DeleteFaviconModalProps) =>
  NiceModal.show('DeleteFaviconModal', { projectSlug, pageSlug })
export const closeDeleteFaviconModal = () => void NiceModal.hide('DeleteFaviconModal')
export const openNewPageModal = ({
  projectId,
  projectSlug,
  domainId,
}: {
  projectId: string
  projectSlug: string
  domainId: string
}) => NiceModal.show('NewPageModal', { projectId, projectSlug, domainId })
export const closeNewPageModall = () => void NiceModal.hide('NewPageModal')

export const openArchiveOfferModal = (payload: ArchiveOfferModalProps) =>
  NiceModal.show('ArchiveOfferModal', payload)
export const closeArchiveOfferModall = () => void NiceModal.hide('ArchiveOfferModal')

export const openUnarchiveOfferModal = (payload: UnarchiveOfferModalProps) =>
  NiceModal.show('UnarchiveOfferModal', payload)
export const closeUnarchiveOfferModall = () => void NiceModal.hide('UnarchiveOfferModal')

export const openDeleteProductModal = (name?: string) =>
  NiceModal.show('DeleteProductModal', { name })
export const closeDeleteProductModall = () => void NiceModal.hide('DeleteProductModal')

export const openEmailSupportModal = (props: EmailSupportModalProps) =>
  NiceModal.show('EmailSupportModal', props)
export const closeEmailSupportModal = () => void NiceModal.hide('EmailSupportModal')

export const openInfoProductModal = (name?: string) => NiceModal.show('InfoProductModal', { name })
export const closeInfoProductModall = () => void NiceModal.hide('InfoProductModal')

export const openDeleteProductImageModal = ({ id, type }: { id: string; type: string }) =>
  NiceModal.show('DeleteProductImageModal', { id, type })
export const closeDeleteProductImageModall = () => void NiceModal.hide('DeleteProductImageModal')

export const openDeleteDeliveryModal = ({ id }: { id: string }) =>
  NiceModal.show('DeleteDeliveryModal', { id })
export const closeDeleteDeliveryModall = () => void NiceModal.hide('DeleteDeliveryModal')

export const openFileModal = ({ url, size, type }: { url: string; size: string; type: string }) =>
  NiceModal.show('FileModal', { url, size, type })
export const closeFileModall = () => void NiceModal.hide('FileModal')

export const openRejectAffiliateModal = ({
  affiliate,
}: {
  affiliate: GetPendingRequests2xxDataItem
}) => NiceModal.show('RejectAffiliateModal', { affiliate })
export const closeRejectAffiliateModal = () => void NiceModal.hide('RejectAffiliateModal')

export const openAcceptAffiliateModal = ({
  affiliate,
}: {
  affiliate: GetPendingRequests2xxDataItem
}) => NiceModal.show('AcceptAffiliateModal', { affiliate })
export const closeAcceptAffiliateModal = () => void NiceModal.hide('AcceptAffiliateModal')

export const openCreateFolderModal = (projectId?: string) =>
  NiceModal.show('CreateFolderModal', projectId)
export const closeCreateFolderModal = () => void NiceModal.hide('CreateFolderModal')

export const openEditFolderModal = ({ item }: { item: Folder }) =>
  NiceModal.show('EditFolderModal', { item })
export const closeEditFolderModal = () => void NiceModal.hide('EditFolderModal')

export const openDeleteFolderModal = ({ item }: { item: Folder }) =>
  NiceModal.show('DeleteFolderModal', { item })
export const closeDeleteFolderModal = () => void NiceModal.hide('DeleteFolderModal')

export const openMoveAssetModal = ({ item }: { item: Assets }) =>
  NiceModal.show('MoveAssetModal', { item })
export const closeMoveAssetModal = () => void NiceModal.hide('MoveAssetModal')

export const openDeleteAssetModal = ({ item }: { item: Assets }) =>
  NiceModal.show('DeleteAssetModal', { item })
export const closeDeleteAssetModal = () => void NiceModal.hide('DeleteAssetModal')

export const openPreviewModal = (page: { packName: string; name: string }) =>
  NiceModal.show('PreviewModal', page)
export const closePreviewModal = () => void NiceModal.hide('PreviewModal')

export const openKanbanSettingsModal = (onSuccess: () => void) =>
  NiceModal.show('KanbanSettingsModal', onSuccess)
export const closeKanbanSettingsModal = () => void NiceModal.hide('KanbanSettingsModal')

export const openImportLeadsModal = () => NiceModal.show('ImportLeadsModal')
export const closeImportLeadsModal = () => void NiceModal.hide('ImportLeadsModal')

export const openCreateTagModal = () => NiceModal.show('CreateTagModal')
export const closeCreateTagModal = () => void NiceModal.hide('CreateTagModal')

export const openApplyTagsModal = ({ leadIds }: { leadIds: string[] }) =>
  NiceModal.show('ApplyTagsModal', { leadIds })
export const closeApplyTagsModal = () => void NiceModal.hide('ApplyTagsModal')

export const openAddToListModal = ({ leadIds }: { leadIds: string[] }) =>
  NiceModal.show('AddToListModal', { leadIds })
export const closeAddToListModal = () => void NiceModal.hide('AddToListModal')

export const openDeleteLeadModal = ({ leadIds }: { leadIds: string[] }) =>
  NiceModal.show('DeleteLeadModal', { leadIds })
export const closeDeleteLeadModal = () => void NiceModal.hide('DeleteLeadModal')

export const openDuplicateTagModal = ({ id, name }: { id: string; name: string }) =>
  NiceModal.show('DuplicateTagModal', { id, name })
export const closeDuplicateTagModal = () => void NiceModal.hide('DuplicateTagModal')

export const openDeleteTagModal = ({ id }: { id: string }) =>
  NiceModal.show('DeleteTagModal', { id })
export const closeDeleteTagModal = () => void NiceModal.hide('DeleteTagModal')

export const openCreateProjectModal = () => NiceModal.show('CreateProjectModal')
export const closeCreateProjectModal = () => void NiceModal.hide('CreateProjectModal')

export const openConfigProjectModal = () => NiceModal.show('ConfigProjectModal')
export const closeConfigProjectModal = () => void NiceModal.hide('ConfigProjectModal')

export const openAddEntityModal = (props: AddEntityModalProps) =>
  NiceModal.show('AddEntityModal', props)
export const closeAddEntityModal = () => void NiceModal.hide('AddEntityModal')

export const openCreateListModal = (redirectToNewList?: boolean) =>
  NiceModal.show('CreateListModal', { redirectToNewList })
export const closeCreateListModal = () => void NiceModal.hide('CreateListModal')

export const openDeleteListModal = ({ id, name }: { id: string; name: string }) =>
  NiceModal.show('DeleteListModal', { id, name })
export const closeDeleteListModal = () => void NiceModal.hide('DeleteListModal')

export const openDuplicateListModal = ({ id, name }: { id: string; name: string }) =>
  NiceModal.show('DuplicateListModal', { id, name })
export const closeDuplicateListModal = () => void NiceModal.hide('DuplicateListModal')

export const openHelpUtmModal = () => NiceModal.show('HelpUtmModal')
export const closeHelpUtmModal = () => void NiceModal.hide('HelpUtmModal')

export const openDeleteTagFromLeadsModal = ({ leadId, tagId }: { leadId: string; tagId: string }) =>
  NiceModal.show('DeleteTagFromLeadsModal', { leadId, tagId })
export const closeDeleteTagFromLeadsModal = () => void NiceModal.hide('DeleteTagFromLeadsModal')

export const openCreateLeadModal = () => NiceModal.show('CreateLeadModal')
export const closeCreateLeadModal = () => void NiceModal.hide('CreateLeadModal')

export const openInactiveAffiliationModal = () => NiceModal.show('InactiveAffiliationModal')
export const closeInactiveAffiliationModal = () => void NiceModal.hide('InactiveAffiliationModal')

export const openMoveAssetAffiliateModal = () => NiceModal.show('MoveAssetAffiliateModal')
export const closeMoveAssetAffiliateModal = () => void NiceModal.hide('MoveAssetAffiliateModal')

export const openRequestModerationModal = () => NiceModal.show('RequestModerationModal')
export const closeRequestModerationModal = () => void NiceModal.hide('RequestModerationModal')

export const openAddCardPaymentModal = () => NiceModal.show('AddCardPaymentModal')
export const closeAddCardPaymentModal = () => void NiceModal.hide('AddCardPaymentModal')
export const openRegisterNumberModal = (allocatedList: RegisterNumberModalProps) =>
  NiceModal.show('RegisterNumberModal', allocatedList)
export const closeRegisterNumberModal = () => void NiceModal.hide('RegisterNumberModal')

export const openCreateAutomationModal = () => void NiceModal.show('CreateAutomationModal')
export const closeCreateAutomationModal = () => void NiceModal.hide('CreateAutomationModal')

export const openCreateAutomationTemplateModal = () =>
  void NiceModal.show('CreateAutomationTemplateModal')
export const closeCreateAutomationTemplateModal = () =>
  void NiceModal.hide('CreateAutomationTemplateModal')

export const openEditAutomationTemplateModal = (flowId: string) =>
  void NiceModal.show('EditAutomationTemplateModal', { flowId })
export const closeEditAutomationTemplateModal = () =>
  void NiceModal.hide('EditAutomationTemplateModal')

export const openShareFlowModal = (id: string) => void NiceModal.show('ShareFlowModal', { id })
export const closeShareFlowModal = () => void NiceModal.hide('ShareFlowModal')

export const openArchiveAutomationModal = (flowId: string, name: string) =>
  void NiceModal.show('ArchiveAutomationModal', { flowId, name })
export const closeArchiveAutomationModal = () => void NiceModal.hide('ArchiveAutomationModal')

export const openDeleteAutomationModal = (flowId: string, name: string) =>
  void NiceModal.show('DeleteAutomationModal', { flowId, name })
export const closeDeleteAutomationModal = () => void NiceModal.hide('DeleteAutomationModal')

export const openDuplicateAutomationModal = (flowId: string, name: string) =>
  void NiceModal.show('DuplicateAutomationModal', { flowId, name })
export const closeDuplicateAutomationModal = () => void NiceModal.hide('DuplicateAutomationModal')

export const openDeleteMessageModal = (id: string, name: string) =>
  void NiceModal.show('DeleteMessageModal', { id, name })
export const closeDeleteMessageModal = () => void NiceModal.hide('DeleteMessageModal')

export const openDeleteProjectModal = (name: string, slug: string) =>
  void NiceModal.show('DeleteProjectModal', { name, slug })
export const closeDeleteProjectModal = () => void NiceModal.hide('DeleteProjectModal')

export const openPopUpVideoClickmaxModal = () => void NiceModal.show('PopUpVideoClickmaxModal')
export const closePopUpVideoClickmaxModal = () => void NiceModal.hide('PopUpVideoClickmaxModal')

export const openDuplicateMessageModal = (messageId: string, name: string) =>
  void NiceModal.show('DuplicateMessageModal', { messageId, name })
export const closeDuplicateMessageModal = () => void NiceModal.hide('DuplicateMessageModal')

export const openExceededModal = ({ type }: ExceededModalProps = {}) =>
  void NiceModal.show('ExceededModal', { type })
export const closeExceededModal = () => void NiceModal.hide('ExceededModal')
export const openNoInstanceAvailableModal = () => void NiceModal.show('NoInstanceAvailableModal')
export const closeNoInstanceAvailableModal = () => void NiceModal.hide('NoInstanceAvailableModal')

export const openExistingDomainModal = () => void NiceModal.show('ExistingDomainModal')
export const closeExistingDomainModal = () => void NiceModal.hide('ExistingDomainModal')

export const openSenderEmailModal = (domainId: string, domainName: string) =>
  void NiceModal.show('SenderEmailModal', { domainId, domainName })
export const closeSenderEmailModal = () => void NiceModal.hide('SenderEmailModal')

export const openImportRedirectModal = ({ projectSlug, projectId }: ImportRedirectModalProps) =>
  NiceModal.show('ImportRedirectModal', { projectSlug, projectId })
export const closeImportRedirectModal = () => void NiceModal.hide('ImportRedirectModal')

export const openPreviewEmailModal = (messageId: string, senderSignatureId: string, html: string) =>
  void NiceModal.show('PreviewEmailModal', { messageId, senderSignatureId, html })
export const closePreviewEmailModal = () => void NiceModal.hide('PreviewEmailModal')

export const openLoadingOverlay = () => void NiceModal.show('LoadingOverlay')
export const closeLoadingOverlay = () => void NiceModal.hide('LoadingOverlay')

export const openSharedNameModal = (id: string, name: string) =>
  void NiceModal.show('SharedNameModal', { id, name })
export const closeSharedNameModal = () => void NiceModal.hide('SharedNameModal')

export const openMessageMetricsModal = (
  metricName: MessageMetricsType,
  messageId: string,
  messageName?: string,
) => NiceModal.show('MessageMetricsModal', { metricName, messageId, messageName })
export const closeMessageMetricsModal = () => void NiceModal.hide('MessageMetricsModal')

export const openCreateListByMetricModal = (
  metricName: MessageMetricsType,
  metricCount: number,
  messageId: string,
  messageName?: string,
) => NiceModal.show('CreateListByMetricModal', { metricName, metricCount, messageId, messageName })
export const closeCreateListByMetricModal = () => void NiceModal.hide('CreateListByMetricModal')

export const openImportSharedProjectModal = ({ sharedId }: ImportSharedProjectModalProps) =>
  NiceModal.show('ImportSharedProjectModal', { sharedId })

export const closeImportSharedProjectModal = () => void NiceModal.hide('ImportSharedProjectModal')
