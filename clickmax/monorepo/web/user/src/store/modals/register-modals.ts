import NiceModal from '@ebay/nice-modal-react'
import { CreateLeadModal } from '@/components/molecules/create-lead-modal'
import { ExceededModal } from '@/components/molecules/exceeded-modal'
import { HelpUtmModal } from '@/components/molecules/help-utm-modal'
import {
  ImportFunnelModal,
  ImportFunnelModalAccess,
  ImportFunnelModalError,
} from '@/components/molecules/import-funnel-modal'
import { KanbanSettingsModal } from '@/components/molecules/kanban-settings-modal'
import { LoadingOverlay } from '@/components/molecules/loading-modal'
import { EditCommisionModal } from '@/components/organisms/affiliates/edit-comission-modal'
import { AcceptAffiliateModal } from '@/components/organisms/affiliates-requests/accept-affilate-modal'
import { RejectAffiliateModal } from '@/components/organisms/affiliates-requests/reject-affilate-modal'
import { MoveAssetAffiliateModal } from '@/components/organisms/affiliates-settings/assets-modals'
import { RequestModerationModal } from '@/components/organisms/affiliates-settings/request-moderation-modal'
import { CreateFolderModal } from '@/components/organisms/assets-management/assets-modals/create-folder'
import { DeleteAssetModal } from '@/components/organisms/assets-management/assets-modals/delete-asset'
import { DeleteFolderModal } from '@/components/organisms/assets-management/assets-modals/delete-folder'
import { EditFolderModal } from '@/components/organisms/assets-management/assets-modals/edit-folder'
import { MoveAssetModal } from '@/components/organisms/assets-management/assets-modals/move-asset'
import { PrivacyModal } from '@/components/organisms/auth/footer/modals/privacy-modal'
import { SupportModal } from '@/components/organisms/auth/footer/modals/support-modal'
import { TermsModal } from '@/components/organisms/auth/footer/modals/terms-modal'
import { CreateAutomationModal } from '@/components/organisms/automations/create/create-automation-modal'
import { CreateAutomationTemplateModal } from '@/components/organisms/automations/create/create-automation-template-modal'
import { ImportRedirectModal } from '@/components/organisms/automations/import-redirect-modal'
import { ArchiveAutomationModal } from '@/components/organisms/automations/list/archive-automation-modal'
import { DeleteAutomationModal } from '@/components/organisms/automations/list/delete-automation-modal'
import { DuplicateAutomationModal } from '@/components/organisms/automations/list/duplicate-automation-modal'
import { EditAutomationTemplateModal } from '@/components/organisms/automations/list/edit-automation-template-modal'
import { ShareFlowModal } from '@/components/organisms/automations/share-modal'
import { ActiveCloakerModal } from '@/components/organisms/cloakers/active'
import { DeleteCloakerModal } from '@/components/organisms/cloakers/delete'
import { HitListCloakerModal } from '@/components/organisms/cloakers/hit-list'
import { InactiveCloakerModal } from '@/components/organisms/cloakers/inactive'
import { ApplyDomainModal } from '@/components/organisms/domains/apply-domain-modal'
import { BindDomainModal } from '@/components/organisms/domains/bind-domain-modal'
import { DeleteDomainModal } from '@/components/organisms/domains/delete-domain-modal'
import { DeleteEmailDomainModal } from '@/components/organisms/domains/delete-email-domain-modal'
import { NewPageModal } from '@/components/organisms/domains/new-page-modal'
import { UnlinkDomainModal } from '@/components/organisms/domains/unlink-domain-modal'
import { ActiveFunnelModal } from '@/components/organisms/funnels/active-modal'
import { CreateFunnelModal } from '@/components/organisms/funnels/create-modal'
import { CreateTemplateFunnelModal } from '@/components/organisms/funnels/create-template-modal'
import { DeleteFunnelModal } from '@/components/organisms/funnels/delete-modal'
import { DuplicateFunnelModal } from '@/components/organisms/funnels/duplicate-modal'
import { EditFunnelModal } from '@/components/organisms/funnels/edit-modal'
import { EditTemplateFunnelModal } from '@/components/organisms/funnels/edit-template-modal'
import { ShareFunnelModal } from '@/components/organisms/funnels/share-modal'
import { ImportProjectModal } from '@/components/organisms/import-project/import-project-modal'
import { IntegrationActiveModal } from '@/components/organisms/integrations/active-modal'
import { IntegrationsDeleteModal } from '@/components/organisms/integrations/delete-modal'
import { IntegrationInactiveModal } from '@/components/organisms/integrations/inactive-modal'
import { IntegrationsGuideModal } from '@/components/organisms/integrations-create/guide-modal'
import { IntegrationDetailsModal } from '@/components/organisms/integrations-show/details-modal'
import { DeleteTagFromLeadsModal } from '@/components/organisms/lead-history/delete-modal'
import { CreateListModal } from '@/components/organisms/leads/lists/create-list-modal'
import { DeleteListModal } from '@/components/organisms/leads/lists/delete-list-modal'
import { DuplicateListModal } from '@/components/organisms/leads/lists/duplicate-modal'
import { AddToListModal } from '@/components/organisms/leads/overview/body/add-to-list-modal'
import { ApplyTagsModal } from '@/components/organisms/leads/overview/body/apply-tags-modal'
import { DeleteLeadModal } from '@/components/organisms/leads/overview/delete-lead-modal'
import { ImportLeadsModal } from '@/components/organisms/leads/overview/import-leads-modal'
import { CreateTagModal } from '@/components/organisms/leads/tags/create-tag-modal'
import { DeleteTagModal } from '@/components/organisms/leads/tags/delete-modal'
import { DuplicateTagModal } from '@/components/organisms/leads/tags/duplicate-modal'
import { ApprovalAffiliationModal } from '@/components/organisms/marketplace-details/approval-affiliation-modal'
import { PreviewEmailModal } from '@/components/organisms/messages/create/editor/preview-email-modal'
import { CreateListByMetricModal } from '@/components/organisms/messages/list/create-list-by-metric-modal'
import { DeleteMessageModal } from '@/components/organisms/messages/list/delete-modal'
import { DuplicateMessageModal } from '@/components/organisms/messages/list/duplicate-message-modal'
import { MessageMetricsModal } from '@/components/organisms/messages/list/message-metrics-modal'
import { ImportSharedProjectModal } from '@/components/organisms/overview/import-shared-project-modal'
import { PopUpVideoClickmaxModal } from '@/components/organisms/overview/pop-up-video-modal'
import { DeletePageModal } from '@/components/organisms/pages/delete-modal'
import { DuplicatePageModal } from '@/components/organisms/pages/duplicate-modal'
import { DeleteFaviconModal } from '@/components/organisms/pages/favicon-modal'
import { PreviewPageModal } from '@/components/organisms/pages/preview'
import { PreviewModal } from '@/components/organisms/pages/preview-modal'
import { BankDetailsModal } from '@/components/organisms/partner/modal-bank-details'
import { ArchiveOfferModal } from '@/components/organisms/products/archice-offer-modal'
import { DeleteDeliveryModal } from '@/components/organisms/products/delete-delivery-modal'
import { DeleteProductImageModal } from '@/components/organisms/products/delete-product-image-modal'
import { DeleteProductModal } from '@/components/organisms/products/delete-product-modal'
import { EmailSupportModal } from '@/components/organisms/products/email-support-modal'
import { FileModal } from '@/components/organisms/products/file-modal'
import { InfoProductModal } from '@/components/organisms/products/info-edit-modal'
import { UnarchiveOfferModal } from '@/components/organisms/products/unarchice-offer-modal'
import { DeleteCreditCardModal } from '@/components/organisms/profile/cards/DeleteCreditCardModal'
import { DeleteAccountInfoModal } from '@/components/organisms/profile/data/delete-account-info-modal'
import { DeleteAccountModal } from '@/components/organisms/profile/data/delete-account-modal'
import { DeleteAccountWalletModal } from '@/components/organisms/profile/data/delete-account-wallet-modal'
import { EditImageProfileModal } from '@/components/organisms/profile/data/edite-image-profile-modal'
import { AddCardPaymentModal } from '@/components/organisms/profile/plans/AddCardPaymentModal'
import { InactiveAffiliationModal } from '@/components/organisms/projects/affiliation-setting/inactive-modal'
import { AddEntityModal } from '@/components/organisms/projects/list/add-entity-modal'
import { ConfigProjectModal } from '@/components/organisms/projects/list/config-project-modal'
import { CreateProjectModal } from '@/components/organisms/projects/list/create-project-modal'
import { DeleteProjectModal } from '@/components/organisms/projects/list/delete-modal'
import { DetailsModal } from '@/components/organisms/projects/list/details-modal'
import { SharedNameModal } from '@/components/organisms/projects/list/shared-name-modal'
import { CancelSubscriptionModal } from '@/components/organisms/sales/products/cancel-subscription-modal'
import { RefundModal } from '@/components/organisms/sales/products/refund-modal'
import { ExistingDomainModal } from '@/components/organisms/triggers'
import { SenderEmailModal } from '@/components/organisms/triggers/body/sender-email-modal'
import { NoInstanceAvailableModal } from '@/components/organisms/whatsapp/no-instance-available-modal'
import { RegisterNumberModal } from '@/components/organisms/whatsapp/register-number-modal'

NiceModal.register('DetailsModal', DetailsModal)
NiceModal.register('SupportModal', SupportModal)
NiceModal.register('TermsModal', TermsModal)
NiceModal.register('PrivacyModal', PrivacyModal)
NiceModal.register('DeleteAccountModal', DeleteAccountModal)
NiceModal.register('DeleteAccountInfoModal', DeleteAccountInfoModal)
NiceModal.register('DeleteAccountWalletModal', DeleteAccountWalletModal)
NiceModal.register('EditImageProfileModal', EditImageProfileModal)
NiceModal.register('ImportFunnelModal', ImportFunnelModal)
NiceModal.register('ImportFunnelModalAccess', ImportFunnelModalAccess)
NiceModal.register('ImportFunnelModalError', ImportFunnelModalError)
NiceModal.register('DeleteCreditCardModal', DeleteCreditCardModal)
NiceModal.register('ApprovalAffiliationModal', ApprovalAffiliationModal)
NiceModal.register('DeleteEmailDomainModal', DeleteEmailDomainModal)
NiceModal.register('DeleteDomainModal', DeleteDomainModal)
NiceModal.register('UnlinkDomainModal', UnlinkDomainModal)
NiceModal.register('BindDomainModal', BindDomainModal)
NiceModal.register('ApplyDomainModal', ApplyDomainModal)
NiceModal.register('BankDetailsModal', BankDetailsModal)
NiceModal.register('ActiveCloakerModal', ActiveCloakerModal)
NiceModal.register('InactiveCloakerModal', InactiveCloakerModal)
NiceModal.register('DeleteCloakerModal', DeleteCloakerModal)
NiceModal.register('HitListCloakerModal', HitListCloakerModal)
NiceModal.register('CancelSubscriptionModal', CancelSubscriptionModal)
NiceModal.register('RefundModal', RefundModal)
NiceModal.register('EditCommisionModal', EditCommisionModal)
NiceModal.register('IntegrationInactiveModal', IntegrationInactiveModal)
NiceModal.register('IntegrationActiveModal', IntegrationActiveModal)
NiceModal.register('IntegrationsDeleteModal', IntegrationsDeleteModal)
NiceModal.register('IntegrationsGuideModal', IntegrationsGuideModal)
NiceModal.register('IntegrationDetailsModal', IntegrationDetailsModal)
NiceModal.register('DuplicateFunnelModal', DuplicateFunnelModal)
NiceModal.register('DeleteFunnelModal', DeleteFunnelModal)
NiceModal.register('CreateFunnelModal', CreateFunnelModal)
NiceModal.register('EditFunnelModal', EditFunnelModal)
NiceModal.register('ActiveFunnelModal', ActiveFunnelModal)
NiceModal.register('ShareFunnelModal', ShareFunnelModal)
NiceModal.register('CreateTemplateFunnelModal', CreateTemplateFunnelModal)
NiceModal.register('EditTemplateFunnelModal', EditTemplateFunnelModal)
NiceModal.register('DuplicatePageModal', DuplicatePageModal)
NiceModal.register('DeletePageModal', DeletePageModal)
NiceModal.register('PreviewPageModal', PreviewPageModal)
NiceModal.register('PreviewModal', PreviewModal)
NiceModal.register('DeleteFaviconModal', DeleteFaviconModal)
NiceModal.register('NewPageModal', NewPageModal)
NiceModal.register('ArchiveOfferModal', ArchiveOfferModal)
NiceModal.register('UnarchiveOfferModal', UnarchiveOfferModal)
NiceModal.register('DeleteProductModal', DeleteProductModal)
NiceModal.register('EmailSupportModal', EmailSupportModal)
NiceModal.register('InfoProductModal', InfoProductModal)
NiceModal.register('DeleteProductImageModal', DeleteProductImageModal)
NiceModal.register('DeleteDeliveryModal', DeleteDeliveryModal)
NiceModal.register('FileModal', FileModal)
NiceModal.register('RejectAffiliateModal', RejectAffiliateModal)
NiceModal.register('AcceptAffiliateModal', AcceptAffiliateModal)
NiceModal.register('EditFolderModal', EditFolderModal)
NiceModal.register('DeleteFolderModal', DeleteFolderModal)
NiceModal.register('CreateFolderModal', CreateFolderModal)
NiceModal.register('MoveAssetModal', MoveAssetModal)
NiceModal.register('DeleteAssetModal', DeleteAssetModal)
NiceModal.register('KanbanSettingsModal', KanbanSettingsModal)
NiceModal.register('ImportLeadsModal', ImportLeadsModal)
NiceModal.register('DeleteLeadModal', DeleteLeadModal)
NiceModal.register('CreateTagModal', CreateTagModal)
NiceModal.register('ApplyTagsModal', ApplyTagsModal)
NiceModal.register('AddToListModal', AddToListModal)
NiceModal.register('DuplicateTagModal', DuplicateTagModal)
NiceModal.register('DeleteTagModal', DeleteTagModal)
NiceModal.register('CreateProjectModal', CreateProjectModal)
NiceModal.register('ConfigProjectModal', ConfigProjectModal)
NiceModal.register('AddEntityModal', AddEntityModal)
NiceModal.register('CreateListModal', CreateListModal)
NiceModal.register('DeleteListModal', DeleteListModal)
NiceModal.register('DuplicateListModal', DuplicateListModal)
NiceModal.register('HelpUtmModal', HelpUtmModal)
NiceModal.register('DeleteTagFromLeadsModal', DeleteTagFromLeadsModal)
NiceModal.register('CreateLeadModal', CreateLeadModal)
NiceModal.register('InactiveAffiliationModal', InactiveAffiliationModal)
NiceModal.register('MoveAssetAffiliateModal', MoveAssetAffiliateModal)
NiceModal.register('RequestModerationModal', RequestModerationModal)
NiceModal.register('AddCardPaymentModal', AddCardPaymentModal)
NiceModal.register('RegisterNumberModal', RegisterNumberModal)
NiceModal.register('CreateAutomationModal', CreateAutomationModal)
NiceModal.register('CreateAutomationTemplateModal', CreateAutomationTemplateModal)
NiceModal.register('EditAutomationTemplateModal', EditAutomationTemplateModal)
NiceModal.register('ArchiveAutomationModal', ArchiveAutomationModal)
NiceModal.register('DeleteAutomationModal', DeleteAutomationModal)
NiceModal.register('DuplicateAutomationModal', DuplicateAutomationModal)
NiceModal.register('ShareFlowModal', ShareFlowModal)
NiceModal.register('DeleteMessageModal', DeleteMessageModal)
NiceModal.register('DeleteProjectModal', DeleteProjectModal)
NiceModal.register('PopUpVideoClickmaxModal', PopUpVideoClickmaxModal)
NiceModal.register('DuplicateMessageModal', DuplicateMessageModal)
NiceModal.register('ExceededModal', ExceededModal)
NiceModal.register('NoInstanceAvailableModal', NoInstanceAvailableModal)
NiceModal.register('ExistingDomainModal', ExistingDomainModal)
NiceModal.register('SenderEmailModal', SenderEmailModal)
NiceModal.register('ImportRedirectModal', ImportRedirectModal)
NiceModal.register('PreviewEmailModal', PreviewEmailModal)
NiceModal.register('LoadingOverlay', LoadingOverlay)
NiceModal.register('SharedNameModal', SharedNameModal)
NiceModal.register('MessageMetricsModal', MessageMetricsModal)
NiceModal.register('CreateListByMetricModal', CreateListByMetricModal)
NiceModal.register('ImportProjectModal', ImportProjectModal)
NiceModal.register('ImportSharedProjectModal', ImportSharedProjectModal)
