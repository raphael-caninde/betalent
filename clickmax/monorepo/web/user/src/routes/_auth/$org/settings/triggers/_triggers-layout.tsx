import { Tabs } from '@clickmax/ui'
import { createFileRoute, Link, Outlet } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import useRouterHook from '@/hook/use-router'

export const Route = createFileRoute('/_auth/$org/settings/triggers/_triggers-layout')({
  component: LayoutComponent,
})

function LayoutComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Triggers', { returnObjects: true })
  const { orgSlug, isEmailTriggers } = useRouterHook()

  const breadcrumb = [
    {
      icon: <Icons.SendPaperPlane className="size-4" />,
      label: t.title,
      link: `/${orgSlug}/settings/triggers/email`,
    },
  ]

  return (
    <LayoutContainer title={t.title} breadcrumb={breadcrumb}>
      <Tabs.TabsGroup className="-mb-5 flex">
        <Tabs.TabItem active={!isEmailTriggers}>
          <Link to={`/${orgSlug}/settings/triggers/email`}>Email</Link>
        </Tabs.TabItem>
      </Tabs.TabsGroup>
      <div className="flex w-full items-center justify-center rounded-r-3xl rounded-b-3xl bg-white/80 p-6">
        <Outlet />
      </div>
    </LayoutContainer>
  )
}
