import { Tabs } from '@clickmax/ui'
import { UserCircle } from '@phosphor-icons/react'
import { createFileRoute, Link, Outlet } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import LayoutContainer from '@/components/molecules/layout-container'
import useRouterHook from '@/hook/use-router'

export const Route = createFileRoute('/_auth/$org/creator/pages/_page-layout')({
  component: LayoutComponent,
})

type BreadcrumbItem = {
  icon?: React.ReactNode
  label: string
  link: string
}

function LayoutComponent() {
  const { t: translations } = useTranslation()
  const t = translations('PagesProperties', { returnObjects: true })

  const { isPageSettingsSEO, isPageSettingsScript, orgSlug, pageSlug } = useRouterHook()

  const breadcrumb = [
    {
      icon: <UserCircle />,
      label: t.title,
      link: `/${orgSlug}/settings/profile`,
    },
  ] as BreadcrumbItem[]

  if (isPageSettingsSEO) {
    breadcrumb.push({
      label: t.seo,
      link: `/${orgSlug}/settings/profile/cards`,
    })
  }

  if (isPageSettingsScript) {
    breadcrumb.push({
      label: t.script,
      link: `/${orgSlug}/settings/profile/plans`,
    })
  }

  return (
    <LayoutContainer title={t.titlePage} breadcrumb={breadcrumb}>
      <div>
        <Tabs.TabsGroup>
          <Tabs.TabItem active={!isPageSettingsScript && !isPageSettingsSEO}>
            <Link to={`/${orgSlug}/creator/pages/${pageSlug}/edit-page`}>
              <p className="z-20">{t.title}</p>
            </Link>
          </Tabs.TabItem>
          <Tabs.TabItem active={isPageSettingsSEO}>
            <Link to={`/${orgSlug}/creator/pages/${pageSlug}/edit-page/seo`}>
              <p className="z-20">{t.seo}</p>
            </Link>
          </Tabs.TabItem>
          <Tabs.TabItem active={isPageSettingsScript}>
            <Link to={`/${orgSlug}/creator/pages/${pageSlug}/edit-page/script`}>
              <p className="z-20">{t.script}</p>
            </Link>
          </Tabs.TabItem>
        </Tabs.TabsGroup>
        <div className="w-full rounded-b-2xl p-5">
          <Outlet />
        </div>
      </div>
    </LayoutContainer>
  )
}
