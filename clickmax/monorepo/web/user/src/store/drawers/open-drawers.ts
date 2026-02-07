import type {
  GetPendingRequests2xxDataItem,
  GetProjectAffiliations2xxProjectAffiliationsDataItem,
} from '@clickmax/affiliates-sdk'
import type { ListLeadsWithKanbanGroupedByTags2xxDataItem } from '@clickmax/crm-sdk'
import type {
  GetBuyerPurchases2xxAddonsItem,
  GetBuyerPurchases2xxPlansItem,
  GetBuyerPurchases2xxPlansItemInvoicesItem,
} from '@clickmax/payments-sdk'
import NiceModal from '@ebay/nice-modal-react'
import type { UTMDetailsDrawerProps } from '@/components/molecules/utm-details-drawer'
import type { FiltersTemplateDrawerProps } from '@/components/organisms/pages/filters-drawer'
import type { Assets } from '@/services/editor/editor-contracts'

export const openDetailsDrawer = () => NiceModal.show('DetailsDrawer')

export const closeDetailsDrawer = () => void NiceModal.hide('DetailsDrawer')

export const openAddCardDrawer = () => NiceModal.show('AddCardDrawer')

export const closeAddCardDrawer = () => void NiceModal.hide('AddCardDrawer')

export const openHistoryPaymentDrawer = ({
  invoices,
}: {
  invoices: GetBuyerPurchases2xxPlansItemInvoicesItem[]
}) => NiceModal.show('HistoryPaymentDrawer', { invoices })

export const closeHistoryPaymentDrawer = () => void NiceModal.hide('HistoryPaymentDrawer')

export const openListCreditCarsDrawer = (
  plan: GetBuyerPurchases2xxPlansItem | GetBuyerPurchases2xxAddonsItem,
) => NiceModal.show('ListCreditCarsDrawer', { plan })

export const closeListCreditCarsDrawer = () => void NiceModal.hide('ListCreditCarsDrawer')

export const openRequestMembershipDrawer = ({ id, name }: { id: string; name: string }) =>
  NiceModal.show('RequestMembershipDrawer', { id, name })

export const closeRequestMembershipDrawer = () => void NiceModal.hide('RequestMembershipDrawer')

export const openWithDrawDrawer = () => void NiceModal.show('WithDrawDrawer')

export const closeWithDrawDrawer = () => void NiceModal.hide('WithDrawDrawer')

export const openAffiliatesFiltersDrawer = () => void NiceModal.show('AffiliatesFiltersDrawer')

export const closeAffiliatesFiltersDrawer = () => void NiceModal.hide('AffiliatesFiltersDrawer')

export const openInfoCommissionDrawer = (
  affiliate: GetProjectAffiliations2xxProjectAffiliationsDataItem,
) => void NiceModal.show('InfoCommissionDrawer', { affiliate })

export const closeInfoCommissionDrawer = () => void NiceModal.hide('InfoCommissionDrawer')

export const openFiltersTemplateDrawer = (templates: FiltersTemplateDrawerProps) =>
  void NiceModal.show('FiltersTemplateDrawer', templates)

export const closeFiltersTemplateDrawer = () => void NiceModal.hide('FiltersTemplateDrawer')

export const openCreatePageDrawer = (templateId?: string) =>
  void NiceModal.show('CreatePageDrawer', { templateId })

export const closeCreatePageDrawer = () => void NiceModal.hide('CreatePageDrawer')
export const openCreateProductDrawer = ({
  isVariant,
  productId,
}: {
  isVariant?: boolean
  productId?: string
}) => void NiceModal.show('CreateProductDrawer', { isVariant, productId })

export const closeCreateProductDrawer = () => void NiceModal.hide('CreateProductDrawer')

export const openUploadsDrawer = ({
  drawerAction,
  linksData,
  isEdit,
  id,
}: {
  id?: string
  linksData?: { title: string; url: string }[]
  drawerAction?: string
  isEdit: boolean
}) => void NiceModal.show('UploadsDrawer', { drawerAction, isEdit, id, linksData })

export const closeUploadsDrawer = () => void NiceModal.hide('UploadsDrawer')

export const openViewDetailsDrawer = ({
  affiliate,
}: {
  affiliate: GetPendingRequests2xxDataItem
}) => void NiceModal.show('ViewDetailsDrawer', { affiliate })

export const closeViewDetailsDrawer = () => void NiceModal.hide('ViewDetailsDrawer')

export const openPreviewAssetDrawer = ({ item }: { item: Assets }) =>
  void NiceModal.show('PreviewAssetDrawer', { item })

export const closePreviewAssetDrawer = () => void NiceModal.hide('PreviewAssetDrawer')

export const openEditAssetDrawer = ({ item }: { item: Assets }) =>
  void NiceModal.show('EditAssetDrawer', { item })

export const closeEditAssetDrawer = () => void NiceModal.hide('EditAssetDrawer')

export const openEmptyLeadsDrawer = () => void NiceModal.show('EmptyLeadsDrawer')

export const closeEmptyLeadsDrawer = () => void NiceModal.hide('EmptyLeadsDrawer')

export const openCreateLeadDrawer = (tag?: ListLeadsWithKanbanGroupedByTags2xxDataItem) =>
  void NiceModal.show('CreateLeadDrawer', { tag })

export const closeCreateLeadDrawer = () => void NiceModal.hide('CreateLeadDrawer')

export const openCreateTagsDrawer = ({ kanban }: { kanban?: boolean }) =>
  void NiceModal.show('CreateTagsDrawer', { kanban })

export const closeCreateTagsDrawer = () => void NiceModal.hide('CreateTagsDrawer')

export const openApplyTagsDrawer = ({ kanban }: { kanban?: boolean }) =>
  void NiceModal.show('ApplyTagsDrawer', { kanban })

export const closeApplyTagsDrawer = () => void NiceModal.hide('ApplyTagsDrawer')

export const openLeadsFiltersDrawer = () => NiceModal.show('LeadsFiltersDrawer')
export const closeLeadsFiltersDrawer = () => void NiceModal.hide('LeadsFiltersDrawer')

export const openOrganizeColumnsDrawer = () => NiceModal.show('OrganizeColumnsDrawer')
export const closeOrganizeColumnsDrawer = () => void NiceModal.hide('OrganizeColumnsDrawer')

export const openMessagesFromListDrawer = ({
  listId,
  name,
  type,
}: {
  listId: string
  name: string
  type: string
}) => NiceModal.show('MessagesFromListDrawer', { listId, name, type })
export const closeMessagesFromListDrawer = () => void NiceModal.hide('MessagesFromListDrawer')

export const openUtmDetailsDrawer = ({ newUtmMetrics }: UTMDetailsDrawerProps) =>
  NiceModal.show('UtmDetailsDrawer', { newUtmMetrics })
export const closeUtmDetailsDrawer = () => void NiceModal.hide('UtmDetailsDrawer')

export const openOrganizeGraphicsDrawer = () => void NiceModal.show('OrganizeGraphicsDrawer')
export const closeOrganizeGraphicsDrawer = () => void NiceModal.hide('OrganizeGraphicsDrawer')

export const openCreateTagsLeadDrawer = () => void NiceModal.show('CreateTagsLeadDrawer')
export const closeCreateTagsLeadDrawer = () => void NiceModal.hide('CreateTagsLeadDrawer')

export const openEditContactDrawer = ({ leadId }: { leadId: string }) =>
  void NiceModal.show('EditContactDrawer', { leadId })
export const closeEditContactDrawer = () => void NiceModal.hide('EditContactDrawer')

export const openSelectFunnelsDrawer = () => void NiceModal.show('SelectFunnelsDrawer')
export const closeSelectFunnelsDrawer = () => void NiceModal.hide('SelectFunnelsDrawer')

export const openSelectPagesDrawer = () => void NiceModal.show('SelectPagesDrawer')
export const closeSelectPagesDrawer = () => void NiceModal.hide('SelectPagesDrawer')

export const openSelectCloakersDrawer = () => void NiceModal.show('SelectCloakersDrawer')
export const closeSelectCloakersDrawer = () => void NiceModal.hide('SelectCloakersDrawer')

export const openSelectAssetsDrawer = () => void NiceModal.show('SelectAssetsDrawer')
export const closeSelectAssetsDrawer = () => void NiceModal.hide('SelectAssetsDrawer')

export const openOrganizeSalesColumnsDrawer = () =>
  void NiceModal.show('OrganizeSalesColumnsDrawer')
export const closeOrganizeSalesColumnsDrawer = () =>
  void NiceModal.hide('OrganizeSalesColumnsDrawer')

export const openSalesFiltersDrawer = () => void NiceModal.show('SalesFiltersDrawer')
export const closeSalesFiltersDrawer = () => void NiceModal.hide('SalesFiltersDrawer')

export const openOrganizeSubscriptionsColumnsDrawer = () =>
  void NiceModal.show('OrganizeSubscriptionsColumnsDrawer')
export const closeOrganizeSubscriptionsColumnsDrawer = () =>
  void NiceModal.hide('OrganizeSubscriptionsColumnsDrawer')

export const openSubscriptionsFiltersDrawer = () =>
  void NiceModal.show('SubscriptionsFiltersDrawer')
export const closeSubscriptionsFiltersDrawer = () =>
  void NiceModal.hide('SubscriptionsFiltersDrawer')
