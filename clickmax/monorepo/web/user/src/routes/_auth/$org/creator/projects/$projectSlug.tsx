import { createFileRoute, useParams } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import { Projects } from '@/components/organisms'
import Loading from '@/components/organisms/projects/edit/loading'
import useRouterHook from '@/hook/use-router'
import { temisRepository } from '@/repository/temis-repository'
import { openConfigProjectModal } from '@/store/modals/open-modals'

export const Route = createFileRoute('/_auth/$org/creator/projects/$projectSlug')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Project', { returnObjects: true })

  const { orgSlug } = useRouterHook()
  const { projectSlug } = useParams({ strict: false })
  const { data: show, isLoading } = temisRepository.useGetProject(projectSlug)

  if (isLoading) {
    return <Loading />
  }

  if (!show) {
    return (
      <LayoutContainer title="Project Not Found" className="mx-auto">
        <div className="flex h-full w-full items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Icons.Warning className="h-32 w-32 text-gray-400" />
            <div className="text-center">
              <h3 className="font-medium text-gray-900 text-lg">{t.NotFound.title}</h3>
              <p className="text-gray-500">{t.NotFound.subtitle}</p>
            </div>
          </div>
        </div>
      </LayoutContainer>
    )
  }

  return (
    <LayoutContainer
      title={show?.name}
      breadcrumb={[
        {
          label: t.Header.myProjects,
          icon: <Icons.Stack fill="#60646C" width={16} height={16} />,
          link: `/${orgSlug}/creator/projects/my-projects`,
        },
        {
          label: show?.name,
        },
      ]}
      buttonChildren={
        <button
          type="button"
          className="flex size-10 items-center justify-center gap-3 rounded-full bg-[#FCFCFDCC] shadow-table-row"
          onClick={() => openConfigProjectModal()}
        >
          <Icons.Faders />
        </button>
      }
    >
      <Projects.Edit project={show} />
    </LayoutContainer>
  )
}
