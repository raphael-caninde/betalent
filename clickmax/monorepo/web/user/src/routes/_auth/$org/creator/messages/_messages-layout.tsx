import { Button, Tabs } from '@clickmax/ui'
import { createFileRoute, Link, Outlet, useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import useRouterHook from '@/hook/use-router'
import { useUserQuery } from '@/services/user/use-user-query'
import { openExceededModal } from '@/store/modals/open-modals'
import { triggerGTagEvent } from '@/utils/trigger-gta-event'

export const Route = createFileRoute('/_auth/$org/creator/messages/_messages-layout')({
  component: LayoutComponent,
})

function LayoutComponent() {
  const navigation = useNavigate()
  const { t: translations } = useTranslation()
  const t = translations('Messages.Header', { returnObjects: true })
  const { orgSlug, isWhatsapp, isEmail } = useRouterHook()
  const { data: dataUser } = useUserQuery()

  const breadcrumb = [
    {
      icon: <IconsAtoms.Send className="size-4" />,
      label: t.breadcrumb,
      link: `/${orgSlug}/creator/messages/whatsapp`,
    },
  ]

  function handleClick() {
    if (dataUser?.access?.features?.plan_type === 'freemium') {
      void openExceededModal()
      return
    }

    triggerGTagEvent('click', {
      event_label: 'CTA criar',
      event_category: 'pages',
    })
    void navigation({ to: `/${orgSlug}/creator/messages/create` })
  }

  return (
    <LayoutContainer
      title={t.title}
      breadcrumb={breadcrumb}
      buttonChildren={
        <div className="flex items-center gap-3">
          <Button
            size="small"
            variant="outlined"
            className="flex items-center gap-3 bg-slate-100 hover:bg-slate-200"
            onClick={() => navigation({ to: `/${orgSlug}/settings/triggers/email` })}
          >
            {t.settings}
            <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
              <div className="flex items-center justify-center rounded-full bg-[#1C2024] p-2">
                <IconsAtoms.Settings className="h-4 w-4 stroke-[#D4FF00] transition-colors" />
              </div>
            </div>
          </Button>

          <Button size="small" className="flex items-center gap-3" onClick={handleClick}>
            {t.create}

            <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
              <div className="flex items-center justify-center rounded-full bg-[#1C2024] p-2">
                <IconsAtoms.ArrowRightv2 className="h-4 w-4 text-[#D4FF00] transition-colors" />
              </div>
            </div>
          </Button>
        </div>
      }
    >
      <Tabs.TabsGroup>
        <Tabs.TabItem active={isEmail}>
          <Link to={`/${orgSlug}/creator/messages/email`}>Email</Link>
        </Tabs.TabItem>
        <Tabs.TabItem active={isWhatsapp}>
          <Link to={`/${orgSlug}/creator/messages/whatsapp`}>Whatsapp</Link>
        </Tabs.TabItem>
      </Tabs.TabsGroup>
      <Outlet />
    </LayoutContainer>
  )
}
