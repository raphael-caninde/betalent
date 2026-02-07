import { Button, Icons as IconsDS, Skeleton } from '@clickmax/ui'
import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import IconsAtoms from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import { Leads } from '@/components/organisms'
import useRouterHook from '@/hook/use-router'
import { useGetListsQuery } from '@/services/crm/use-crm-query'
import { listsStore } from '@/store/ducks/lists'
import { openCreateListModal } from '@/store/modals/open-modals'

export const Route = createFileRoute('/_auth/$org/leads/lists/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const tHeader = translations('Lists.Header', { returnObjects: true })
  const { filters } = useSnapshot(listsStore)

  const { orgSlug } = useRouterHook()
  const { data: listAll, isPending } = useGetListsQuery({
    page: filters.page,
    perPage: filters.perPage,
  })

  const breadcrumb = [
    {
      icon: <IconsAtoms.Notes />,
      label: tHeader.breadcrumb,
      link: `/${orgSlug}/leads/lists`,
    },
  ]

  const displayTextLeads =
    listAll &&
    `${listAll?.meta.countItens} ${listAll?.meta.countItens > 1 ? tHeader.lists : tHeader.list}`

  return (
    <LayoutContainer
      breadcrumb={breadcrumb}
      title={
        <div className="flex flex-col items-start gap-2">
          <p className="font-bold font-plus-jakarta-sans text-[#1C2024] text-xl md:text-3xl">
            {tHeader.title}
          </p>
          {isPending ? (
            <Skeleton className="h-[20px] w-[314px] rounded-lg" />
          ) : (
            <p className="font-inter font-normal text-[#828282] text-base leading-tight">
              {tHeader.subtitle} <b className="text-gray-950">{displayTextLeads}</b>
            </p>
          )}
        </div>
      }
      buttonChildren={
        <Button
          size="small"
          className="flex items-center gap-3 text-nowrap py-3"
          onClick={() => {
            openCreateListModal()
          }}
        >
          {tHeader.create}
          <div className="rounded-full bg-slate-12 p-[6px]">
            <IconsDS.NeutralArrow width={16} height={16} className="rotate-0 fill-[#D4FF00]" />
          </div>
        </Button>
      }
    >
      <Leads.Lists.Body />
    </LayoutContainer>
  )
}
