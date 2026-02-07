import { Button } from '@clickmax/ui'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import { Automations } from '@/components/organisms'
import useRouterHook from '@/hook/use-router'
import { useUserQuery } from '@/services/user/use-user-query'
import { openCreateAutomationTemplateModal } from '@/store/modals/open-modals'
import { triggerGTagEvent } from '@/utils/trigger-gta-event'

export const Route = createFileRoute('/_auth/$org/creator/automations/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const navigate = useNavigate()
  const t = translations('Automations.Header', { returnObjects: true })
  const { orgSlug } = useRouterHook()
  const { data: userData } = useUserQuery()

  const breadcrumb = [
    {
      icon: <IconsAtoms.MessageTree className="size-4" />,
      label: t.breadcrumb,
      link: `/${orgSlug}/creator/automations`,
    },
  ]

  return (
    <LayoutContainer
      title={t.title}
      breadcrumb={breadcrumb}
      buttonChildren={
        <Button
          size="small"
          onClick={() => {
            !userData?.profile.template &&
              void navigate({
                to: `/${orgSlug}/creator/automations/templates`,
              })

            userData?.profile.template && void openCreateAutomationTemplateModal()
            triggerGTagEvent('click', {
              event_label: 'CTA criar',
              event_category: 'pages',
            })
          }}
        >
          <div className="flex items-center gap-3">
            {t.create}

            <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
              <div className="flex items-center justify-center rounded-full bg-[#1C2024] p-2">
                <IconsAtoms.ArrowRightv2 className="h-4 w-4 text-[#D4FF00] transition-colors" />
              </div>
            </div>
          </div>
        </Button>
      }
    >
      <Automations.List />
    </LayoutContainer>
  )
}
