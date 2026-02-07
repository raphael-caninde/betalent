import { Button, Icons as IconsDS, Skeleton } from '@clickmax/ui'
import * as IconPhosphor from '@phosphor-icons/react'
import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Icons from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import { Leads } from '@/components/organisms'
import useRouterHook from '@/hook/use-router'
import { useListLeadsQuery } from '@/services/crm/use-crm-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { leadsDrawerFiltersStore } from '@/store/ducks/leads-drawer-filters'
import { leadsFiltersStore } from '@/store/ducks/leads-filters'
import {
  openCreateLeadModal,
  openExceededModal,
  openImportLeadsModal,
} from '@/store/modals/open-modals'
import { cleanParams } from '@/utils/clean-params'

export const Route = createFileRoute('/_auth/$org/leads/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const tHeader = translations('Leads.Header', { returnObjects: true })
  const tBody = translations('Leads.Body', { returnObjects: true })
  const { orgSlug } = useRouterHook()
  const { filters } = useSnapshot(leadsFiltersStore)

  const {
    filters: leadsDrawersFilters,
    paymentsFilter: leadsDrawersPaymentsFilters,
    applyFilter,
  } = useSnapshot(leadsDrawerFiltersStore)

  const { page, perPage, selectedOrder, emptyEmail, emptyTelephone } = filters
  const orderBy = Object.fromEntries(
    Object.entries(selectedOrder).filter(([_, value]) => value !== undefined),
  )

  const { emptyEmail: _, emptyTelephone: __, ...mutableLeadsDrawersFilters } = leadsDrawersFilters

  const { data: listLeadsData, isPending: isPendingListLeads } = useListLeadsQuery({
    filter: {
      ...cleanParams({
        ...mutableLeadsDrawersFilters,
      }),
    },
    paymentsFilter: {
      ...cleanParams({
        ...leadsDrawersPaymentsFilters,
      }),
    },
    page,
    perPage,
    ...(Object.keys(orderBy).length > 0 && { orderBy }),
    emptyEmail,
    emptyTelephone,
  })

  const breadcrumb = [
    {
      icon: <IconPhosphor.AddressBook width={16} height={16} />,
      label: tHeader.breadcrumb,
      link: `/${orgSlug}/leads`,
    },
  ]
  const dataResultLeads = {
    data: applyFilter ? listLeadsData?.data : listLeadsData?.data,
    itens: applyFilter ? listLeadsData?.meta?.countItens : listLeadsData?.meta?.countItens,
  }

  const displayTextLeads = `${dataResultLeads.itens} ${tBody.contacts}`

  const { data: user } = useUserQuery()

  return (
    <LayoutContainer
      breadcrumb={breadcrumb}
      title={
        <div className="flex flex-col items-start gap-2">
          <p className="font-bold font-plus-jakarta-sans text-[#1C2024] text-xl md:text-3xl">
            {tHeader.title}
          </p>
          {isPendingListLeads ? (
            <Skeleton className="h-[20px] w-[314px] rounded-lg" />
          ) : (
            typeof dataResultLeads.itens === 'number' && (
              <p className="font-inter font-normal text-[#828282] text-base leading-tight">
                {tBody.totalLabel} <b className="text-gray-950">{displayTextLeads}</b>
              </p>
            )
          )}
        </div>
      }
      buttonChildren={
        <div className="flex flex-wrap items-center justify-end gap-4">
          <Button
            size="small"
            variant="outlined"
            className="flex items-center gap-3 text-nowrap py-3"
            onClick={() => {
              if (user?.access?.features?.plan_type === 'freemium') {
                void openExceededModal()
                return
              }
              void openImportLeadsModal()
            }}
          >
            {tBody.importCsv}
            <div className="rounded-full bg-slate-12 p-[6px]">
              <Icons.LeadIntegration width={16} height={16} className="rotate-0 text-[#D4FF00]" />
            </div>
          </Button>
          <Button
            size="small"
            className="flex items-center gap-3 text-nowrap py-3"
            onClick={() => {
              void openCreateLeadModal()
            }}
          >
            {tBody.createLead}
            <div className="rounded-full bg-slate-12 p-[6px]">
              <IconsDS.NeutralArrow width={16} height={16} className="rotate-0 fill-[#D4FF00]" />
            </div>
          </Button>
        </div>
      }
    >
      <Leads.Overview.Body />
    </LayoutContainer>
  )
}
