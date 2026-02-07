import { Button } from '@clickmax/ui'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import Icons from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import { ListDetails } from '@/components/organisms'
import useRouterHook from '@/hook/use-router'
import { useGetListByIdQuery } from '@/services/crm/use-crm-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { PenEdit } from '@/shared/ui/icons'
import { openExceededModal, openImportLeadsModal } from '@/store/modals/open-modals'

export const Route = createFileRoute('/_auth/$org/leads/lists/$listId/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('ListDetails.Header', { returnObjects: true })
  const tLists = translations('Lists.Header', { returnObjects: true })

  const tBody2 = translations('Leads.Body', { returnObjects: true })

  const { data: user } = useUserQuery()
  const { orgSlug, listId } = useRouterHook()

  const { data } = useGetListByIdQuery(listId)

  const breadcrumb = [
    {
      icon: <IconsAtoms.Notes />,
      label: tLists.breadcrumb,
      link: `/${orgSlug}/leads/lists`,
    },
    {
      label: data?.name || t.breadcrumb,
      link: `/${orgSlug}/leads/lists/${listId}`,
    },
  ]

  return (
    <LayoutContainer
      title={data?.name || t.title}
      breadcrumb={breadcrumb}
      buttonChildren={
        <div className="flex items-center gap-4">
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
            {tBody2.importCsv}
            <div className="rounded-full bg-slate-12 p-[6px]">
              <Icons.LeadIntegration width={16} height={16} className="rotate-0 text-[#D4FF00]" />
            </div>
          </Button>
          <Button
            size="small"
            variant="ghost"
            asChild
            className="flex items-center gap-3 bg-white py-3 pr-3 pl-6 shadow"
          >
            <Link to={`/${orgSlug}/leads/lists/${listId}/edit`}>
              {t.edit}

              <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
                <div className="flex items-center justify-center rounded-full bg-[#1C2024] p-2">
                  <PenEdit className="h-4 w-4 text-[#D4FF00] transition-colors" />
                </div>
              </div>
            </Link>
          </Button>
        </div>
      }
    >
      <ListDetails.Body />
    </LayoutContainer>
  )
}
