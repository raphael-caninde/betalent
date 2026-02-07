import { Button } from '@clickmax/ui'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import { Pages } from '@/components/organisms'
import useRouterHook from '@/hook/use-router'
import { useUserQuery } from '@/services/user/use-user-query'
import { triggerGTagEvent } from '@/utils/trigger-gta-event'

export const Route = createFileRoute('/_auth/$org/creator/pages/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Pages.Header', { returnObjects: true })

  const { data: profile } = useUserQuery()

  const { orgSlug } = useRouterHook()

  const createPageUrl = profile?.profile.template
    ? `/${orgSlug}/creator/pages/create-template`
    : `/${orgSlug}/creator/pages/templates`

  const breadcrumb = [
    {
      icon: <IconsAtoms.Browsers className="size-4" />,
      label: t.breadcrumb,
      link: `/${orgSlug}/creator/pages`,
    },
  ]

  return (
    <LayoutContainer
      title={t.title}
      breadcrumb={breadcrumb}
      buttonChildren={
        <Button size="small" asChild className="flex items-center gap-3">
          <Link
            to={createPageUrl}
            onClick={() => {
              triggerGTagEvent('click', {
                event_label: 'CTA criar',
                event_category: 'pages',
              })
            }}
          >
            {t.create}

            <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
              <div className="flex items-center justify-center rounded-full bg-[#1C2024] p-2">
                <IconsAtoms.ArrowRightv2 className="h-4 w-4 text-[#D4FF00] transition-colors" />
              </div>
            </div>
          </Link>
        </Button>
      }
    >
      <Pages.Body />
    </LayoutContainer>
  )
}
