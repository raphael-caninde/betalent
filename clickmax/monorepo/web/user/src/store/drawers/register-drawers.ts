import NiceModal from '@ebay/nice-modal-react'
import { CreateLeadDrawer } from '@/components/molecules/create-lead-drawer'
import { CreatePageDrawer } from '@/components/molecules/create-page-drawer'
import { CreateTagsDrawer } from '@/components/molecules/create-tags-drawer'
import { EditContactDrawer } from '@/components/molecules/edit-lead-drawer'
import OrganizeGraphicsDrawer from '@/components/molecules/organize-graphics-drawer'
import { UTMDetailsDrawer } from '@/components/molecules/utm-details-drawer'
import { AffiliatesFiltersDrawer } from '@/components/organisms/affiliates/filters-drawer'
import { InfoCommissionDrawer } from '@/components/organisms/affiliates/Info-commision-drawer'
import { ViewDetailsDrawer } from '@/components/organisms/affiliates-requests/view-details-drawer'
import { SelectAssetsDrawer } from '@/components/organisms/affiliates-settings/select-assets-drawer'
import { SelectCloakersDrawer } from '@/components/organisms/affiliates-settings/select-cloakers-drawer'
import { SelectFunnelsDrawer } from '@/components/organisms/affiliates-settings/select-funnels-drawer'
import { SelectPagesDrawer } from '@/components/organisms/affiliates-settings/select-pages-drawer'
import { EditAssetDrawer } from '@/components/organisms/assets-management/assets-modals/edit-asset'
import { CreateTagsLeadDrawer } from '@/components/organisms/lead-history/tag-drawer'
import { MessagesFromListDrawer } from '@/components/organisms/leads/lists/messages-from-list-drawer'
import { ApplyTagsDrawer } from '@/components/organisms/leads/overview/body/apply-tags-drawer'
import { EmptyLeadsDrawer } from '@/components/organisms/leads/overview/body/empty-leads-drawer'
import { LeadsFiltersDrawer } from '@/components/organisms/leads/overview/body/filters-drawer'
import { OrganizeColumnsDrawer } from '@/components/organisms/leads/overview/body/organize-columns-drawer'
import { RequestMembershipDrawer } from '@/components/organisms/marketplace-details/request-membership-drawer'
import { FiltersTemplateDrawer } from '@/components/organisms/pages/filters-drawer'
import { CreateProductDrawer } from '@/components/organisms/products/create-product-drawer'
import { UploadsDrawer } from '@/components/organisms/products/uploads-drawer'
import { AddCardDrawer } from '@/components/organisms/profile/cards/AddCardDrawer'
import { HistoryPaymentDrawer } from '@/components/organisms/profile/plans/HistoryPaymentDrawer'
import { ListCreditCarsDrawer } from '@/components/organisms/profile/plans/ListCardsDrawer'
import { DetailsDrawer } from '@/components/organisms/projects/list/details-drawer'
import { SalesFiltersDrawer } from '@/components/organisms/sales/products/filters-drawer'
import { OrganizeSalesColumnsDrawer } from '@/components/organisms/sales/products/organize-columns-drawer'
import { WithDrawDrawer } from '@/components/organisms/sales/products/with-draw-drawer'
import { SubscriptionsFiltersDrawer } from '@/components/organisms/sales/signatures/filters-drawer'
import { OrganizeSubscriptionsColumnsDrawer } from '@/components/organisms/sales/signatures/organize-columns-drawer'

NiceModal.register('DetailsDrawer', DetailsDrawer)
NiceModal.register('AddCardDrawer', AddCardDrawer)
NiceModal.register('HistoryPaymentDrawer', HistoryPaymentDrawer)
NiceModal.register('ListCreditCarsDrawer', ListCreditCarsDrawer)
NiceModal.register('RequestMembershipDrawer', RequestMembershipDrawer)
NiceModal.register('WithDrawDrawer', WithDrawDrawer)
NiceModal.register('AffiliatesFiltersDrawer', AffiliatesFiltersDrawer)
NiceModal.register('AffiliatesFiltersDrawer', AffiliatesFiltersDrawer)
NiceModal.register('InfoCommissionDrawer', InfoCommissionDrawer)
NiceModal.register('FiltersTemplateDrawer', FiltersTemplateDrawer)
NiceModal.register('CreatePageDrawer', CreatePageDrawer)
NiceModal.register('CreateProductDrawer', CreateProductDrawer)
NiceModal.register('UploadsDrawer', UploadsDrawer)
NiceModal.register('ViewDetailsDrawer', ViewDetailsDrawer)
NiceModal.register('EditAssetDrawer', EditAssetDrawer)
NiceModal.register('CreateLeadDrawer', CreateLeadDrawer)
NiceModal.register('EmptyLeadsDrawer', EmptyLeadsDrawer)
NiceModal.register('CreateTagsDrawer', CreateTagsDrawer)
NiceModal.register('ApplyTagsDrawer', ApplyTagsDrawer)
NiceModal.register('LeadsFiltersDrawer', LeadsFiltersDrawer)
NiceModal.register('OrganizeColumnsDrawer', OrganizeColumnsDrawer)
NiceModal.register('MessagesFromListDrawer', MessagesFromListDrawer)
NiceModal.register('UtmDetailsDrawer', UTMDetailsDrawer)
NiceModal.register('OrganizeGraphicsDrawer', OrganizeGraphicsDrawer)
NiceModal.register('CreateTagsLeadDrawer', CreateTagsLeadDrawer)
NiceModal.register('EditContactDrawer', EditContactDrawer)
NiceModal.register('SelectFunnelsDrawer', SelectFunnelsDrawer)
NiceModal.register('SelectPagesDrawer', SelectPagesDrawer)
NiceModal.register('SelectCloakersDrawer', SelectCloakersDrawer)
NiceModal.register('SelectAssetsDrawer', SelectAssetsDrawer)
NiceModal.register('OrganizeSalesColumnsDrawer', OrganizeSalesColumnsDrawer)
NiceModal.register('SalesFiltersDrawer', SalesFiltersDrawer)
NiceModal.register('OrganizeSubscriptionsColumnsDrawer', OrganizeSubscriptionsColumnsDrawer)
NiceModal.register('SubscriptionsFiltersDrawer', SubscriptionsFiltersDrawer)
