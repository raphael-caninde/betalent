import { Tabs } from '@clickmax/ui'
import { createFileRoute, Link, Outlet } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import LayoutContainer from '@/components/molecules/layout-container'
import useRouterHook from '@/hook/use-router'
import { temisRepository } from '@/repository/temis-repository'
import { currentProjectStore } from '@/store/ducks/project'

export const Route = createFileRoute('/_auth/$org/settings/projects/_$projectSlug-layout')({
  component: LayoutComponent,
})

function LayoutComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Projects.Header', { returnObjects: true })

  const { isAffiliation, isAssets, orgSlug } = useRouterHook()
  const { slug: projectSlug } = useSnapshot(currentProjectStore)
  const { data: show } = temisRepository.useGetProject(projectSlug)

  return (
    <LayoutContainer title={show?.name} className="mx-auto">
      <div>
        <Tabs.TabsGroup>
          <Tabs.TabItem active={!isAssets && !isAffiliation}>
            <Link to={`/${orgSlug}/settings/projects/${projectSlug}`}>
              <p className="z-20">{t.config}</p>
            </Link>
          </Tabs.TabItem>
          {/* {!show?.isImported && (
            <Tabs.TabItem active={isAffiliation}>
              <Link to={`/${orgSlug}/projects/${projectSlug}/affiliation`}>
                <p className="z-20">{t.affiliate}</p>
              </Link>
            </Tabs.TabItem>
          )} */}
          <Tabs.TabItem active={isAssets}>
            <Link to={`/${orgSlug}/settings/projects/${projectSlug}/assets`}>
              <p className="z-20">{t.assets}</p>
            </Link>
          </Tabs.TabItem>
        </Tabs.TabsGroup>
        <div className="w-full rounded-b-2xl bg-[#FCFCFDCC] p-5">
          <Outlet />
        </div>
      </div>
    </LayoutContainer>
  )
}
