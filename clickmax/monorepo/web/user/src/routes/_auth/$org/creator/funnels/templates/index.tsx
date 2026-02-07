import { Button } from '@clickmax/ui'
import { ArrowRight } from '@phosphor-icons/react'
import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import { Funnels } from '@/components/organisms'
import useRouterHook from '@/hook/use-router'
import { useListFunnelsQuery } from '@/services/funnels/use-funnels-querys'
import { useUserQuery } from '@/services/user/use-user-query'
import { openCreateFunnelModal, openExceededModal } from '@/store/modals/open-modals'

export const Route = createFileRoute('/_auth/$org/creator/funnels/templates/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Funnels', { returnObjects: true })

  const { orgSlug, projectSlug } = useRouterHook()

  const breadcrumb = [
    {
      icon: <IconsAtoms.Funnelv2 className="size-4" />,
      label: t.Header.breadcrumb,
      link: `/${orgSlug}/creator/funnels`,
    },
    {
      label: t.Templates.breadcrumb,
      link: `/${orgSlug}/creator/funnels/templates`,
    },
  ]

  const { data: dataUser } = useUserQuery()

  const { data: dataFunnels } = useListFunnelsQuery({
    page: 1,
    perPage: 10,
    projectSlug,
  })

  const limitReached = dataUser?.access?.features?.funnels
    ? (dataFunnels?.data?.length ?? 0) >= dataUser?.access?.features?.funnels
    : false

  return (
    <LayoutContainer
      title={t.Templates.title}
      description={t.Templates.description}
      breadcrumb={breadcrumb}
      buttonChildren={
        <Button
          size="small"
          onClick={() => {
            if (limitReached) {
              void openExceededModal({ type: 'funnels' })
              return
            }
            void openCreateFunnelModal({})
          }}
          type="button"
        >
          <div className="flex items-center gap-3">
            {t.Templates.create}

            <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
              <div className="flex items-center justify-center rounded-full bg-[#1C2024] p-2">
                <ArrowRight className="h-4 w-4 text-[#D4FF00] transition-colors" />
              </div>
            </div>
          </div>
        </Button>
      }
    >
      <Funnels.Templates />
    </LayoutContainer>
  )
}
