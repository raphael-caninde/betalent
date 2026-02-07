import { Tabs } from '@clickmax/ui'
import { UserCircle } from '@phosphor-icons/react'
import { createFileRoute, Link, Outlet } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import LayoutContainer from '@/components/molecules/layout-container'
import useRouterHook from '@/hook/use-router'
import { useUserQuery } from '@/services/user/use-user-query'

export const Route = createFileRoute('/_auth/$org/settings/_profile-layout')({
  component: LayoutComponent,
})

type BreadcrumbItem = {
  icon?: React.ReactNode
  label: string
  link: string
}

function LayoutComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Profile.Header', { returnObjects: true })

  const { isProfile, isWallet, isCards, isPans, isPackages, orgSlug } = useRouterHook()

  const { data: user } = useUserQuery()

  const breadcrumb = [
    {
      icon: <UserCircle />,
      label: t.title,
      link: `/${orgSlug}/settings/profile`,
    },
  ] as BreadcrumbItem[]

  if (isCards) {
    breadcrumb.push({
      label: t.cards,
      link: `/${orgSlug}/settings/profile/cards`,
    })
  }

  if (isPans) {
    breadcrumb.push({
      label: t.plans,
      link: `/${orgSlug}/settings/profile/plans`,
    })
  }

  if (isPackages) {
    breadcrumb.push({
      label: t.packages,
      link: `/${orgSlug}/settings/profile/packages`,
    })
  }

  return (
    <LayoutContainer title={t.title} breadcrumb={breadcrumb}>
      <div>
        <Tabs.TabsGroup>
          <Tabs.TabItem active={isProfile && !isWallet && !isCards && !isPans && !isPackages}>
            <Link to={`/${orgSlug}/settings/profile`}>
              <p className="z-20">{t.account}</p>
            </Link>
          </Tabs.TabItem>
          {user?.access?.features?.plan_type !== 'outsider' && (
            <>
              {!user?.access?.features?.ticto_code && (
                <Tabs.TabItem active={isCards}>
                  <Link to={`/${orgSlug}/settings/profile/cards`}>
                    <p className="z-20">{t.cards}</p>
                  </Link>
                </Tabs.TabItem>
              )}
              <Tabs.TabItem active={isPans}>
                <Link to={`/${orgSlug}/settings/profile/plans`}>{t.plans}</Link>
              </Tabs.TabItem>
              {user?.access?.features?.plan_type !== 'freemium' && (
                <Tabs.TabItem active={isPackages}>
                  <Link to={`/${orgSlug}/settings/profile/packages`}>
                    <p className="z-20">{t.packages}</p>
                  </Link>
                </Tabs.TabItem>
              )}
            </>
          )}
        </Tabs.TabsGroup>
        <div className="w-full rounded-b-2xl bg-[#FCFCFDCC] p-5">
          <Outlet />
        </div>
      </div>
    </LayoutContainer>
  )
}
