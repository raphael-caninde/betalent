import { Button, Tabs } from '@clickmax/ui'
import * as IconPhosphor from '@phosphor-icons/react'
import { createFileRoute, Link, Outlet } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import useRouterHook from '@/hook/use-router'
import { openCreateProjectModal } from '@/store/modals/open-modals'

export const Route = createFileRoute('/_auth/$org/creator/projects/_projects-layout')({
  component: LayoutComponent,
})

function LayoutComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Project', { returnObjects: true })

  const { orgSlug, isMyProjects, isImportedProjects } = useRouterHook()

  const breadcrumb = [
    {
      icon: <IconsAtoms.Stack fill="#60646C" width={16} height={16} />,
      label: t.Header.myProjects,
      link: `/${orgSlug}/creator/projects/my-projects`,
    },
  ]

  return (
    <LayoutContainer
      title={t.Header.myProjects}
      breadcrumb={breadcrumb}
      buttonChildren={
        <Button
          size="small"
          className="flex items-center gap-3"
          onClick={() => openCreateProjectModal()}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              openCreateProjectModal()
            }
          }}
        >
          {t.Header.create}
          <IconPhosphor.ArrowRight
            width={28}
            height={28}
            className="rounded-full bg-[#1C2024] p-[3px] text-[#D4FF00]"
          />
        </Button>
      }
    >
      <Tabs.TabsGroup>
        <Tabs.TabItem active={isMyProjects}>
          <Link to={`/${orgSlug}/creator/projects/my-projects`}>Meus Projetos</Link>
        </Tabs.TabItem>
        <Tabs.TabItem active={isImportedProjects}>
          <Link to={`/${orgSlug}/creator/projects/imported`}>Projetos importados</Link>
        </Tabs.TabItem>
      </Tabs.TabsGroup>
      <Outlet />
    </LayoutContainer>
  )
}
