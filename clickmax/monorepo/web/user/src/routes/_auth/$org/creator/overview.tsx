import { Button, Dropdown } from '@clickmax/ui'
import { ListMagnifyingGlass } from '@phosphor-icons/react'
import { createFileRoute, useNavigate, useRouter } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import AvatarComponent from '@/components/atoms/avatar'
import Icons from '@/components/atoms/icons'
import ExceededBanner from '@/components/molecules/exceeded-banner'
import LayoutContainer from '@/components/molecules/layout-container'
import { Overview } from '@/components/organisms'
import { BadgeCommision } from '@/components/organisms/overview/badge'
import useRouterHook from '@/hook/use-router'
import { temisRepository } from '@/repository/temis-repository'
import type { Project } from '@/services/projects/projects-contract'
import { useChangeDefaultProjectMutation } from '@/services/projects/use-projects-mutations'
import { useUserQuery } from '@/services/user/use-user-query'
import { currentProjectActions } from '@/store/ducks/project'
import {
  openCreateProjectModal,
  openImportSharedProjectModal,
  openPopUpVideoClickmaxModal,
} from '@/store/modals/open-modals'
import { setDefaultProject } from '@/utils/set-default-project'

type BreadcrumbItem = {
  icon?: React.ReactNode
  label: string
  link: string
}

export const Route = createFileRoute('/_auth/$org/creator/overview')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Overview', { returnObjects: true })
  const tHeader = translations('Dashboard.Header.Drop', { returnObjects: true })
  const { orgSlug, projectSlug } = useRouterHook()
  const { data: user } = useUserQuery()

  const { useGetProject } = temisRepository
  const { data: dataProject, isSuccess: isSuccessProject } = useGetProject(projectSlug)
  const { mutate } = useChangeDefaultProjectMutation()

  const { data: dataProjects } = temisRepository.useGetProjectFilters()
  const router = useRouter()
  const navigation = useNavigate()
  const [showAllProjects, setShowAllProjects] = useState(false)

  const isViewModalVideoClickmax = !user?.profile.flags?.isViewModalVideoClickmax

  useEffect(() => {
    const searchParams = new URLSearchParams(router.state.location.search)
    const sharedId = searchParams.get('sharedId')

    if (sharedId) {
      openImportSharedProjectModal({ sharedId })
    }
  }, [router.state.location.search])

  async function handleSetDefaultProject(project: Project) {
    setDefaultProject(project.slug, project.id)
    mutate(project?.slug)
    currentProjectActions.setProject({ slug: project.slug, id: project.id })
  }

  const handleEditProject = async (project: Project) => {
    await handleSetDefaultProject(project)
    navigation({ to: `/${orgSlug}/settings/projects/${project.slug}` })
  }

  useEffect(() => {
    if (
      isViewModalVideoClickmax &&
      (user?.profile.kyc as unknown as { version: string })?.version
    ) {
      void openPopUpVideoClickmaxModal()
    }
  }, [isViewModalVideoClickmax, user])

  const breadcrumb = [
    {
      icon: <ListMagnifyingGlass className="text-[#60646C]" />,
      label: t.breadcrumb,
      link: `/${orgSlug}/creator/overview`,
    },
  ] as BreadcrumbItem[]

  const orderedProjects = dataProjects?.length
    ? [
        ...dataProjects.filter((project) => project.slug === projectSlug),
        ...dataProjects.filter((project) => project.slug !== projectSlug),
      ]
    : []

  const ProjectSelector = useMemo(() => {
    if (!dataProject) return null

    return (
      <Dropdown.Root>
        <Dropdown.Trigger className="group hidden md:flex">
          <div className="flex items-center justify-between gap-2 py-2">
            <button type="button" className="flex w-full cursor-pointer items-center gap-4">
              <AvatarComponent
                src={dataProject.imageIconUrl || ''}
                fallback={dataProject.name[0] || ''}
                fallbackClassName="h-[40px] w-[40px]"
                delayMs={600}
                className="h-[40px] min-h-full w-[40px] min-w-[40px] uppercase"
              />
              <p className="font-bold font-plus-jakarta-sans text-[#1C2024] text-xl md:text-4xl">
                {dataProject.name}
              </p>
              <div className="flex h-7 min-w-7 items-center justify-center gap-2 rounded-[122px] bg-[#FAFAFA] shadow-[0px_0px_0px_1px_rgba(0,0,0,0.02),_0px_1px_1px_0px_rgba(0,0,0,0.04)] outline outline-2 outline-[#313335]/10 outline-offset-[-1px]">
                <Icons.NewCaret
                  aria-hidden
                  className="group-data-[state=open]:-rotate-[90deg] size-4 rotate-[90deg] text-[#1C2024] transition-transform duration-300 ease-[cubic-bezier(0.87,_0,_0.13,_1)]"
                />
              </div>
            </button>
          </div>
        </Dropdown.Trigger>
        <Dropdown.Portal>
          <Dropdown.Content
            align="start"
            sideOffset={8}
            className="z-30 w-full max-w-[400px] flex-col gap-6 rounded-[18px] border border-[#F0F0F3] bg-white p-6"
          >
            <Dropdown.Item>
              <p className="flex items-center gap-3 font-inter font-medium text-slate-11 text-sm">
                {tHeader.project}
              </p>
              <div
                className={`mt-4 flex flex-col gap-4 ${
                  showAllProjects ? 'max-h-[200px] overflow-y-auto' : ''
                }`}
              >
                {orderedProjects
                  .slice(0, showAllProjects ? orderedProjects.length : 3)
                  .map((project) => (
                    <div
                      key={project.id}
                      className="flex items-center justify-between gap-2 border-[#F0F0F3] border-b pb-2"
                    >
                      <button
                        type="button"
                        onClick={() => handleSetDefaultProject(project)}
                        className="flex w-full cursor-pointer items-center gap-4"
                      >
                        <AvatarComponent
                          src={project.imageIconUrl || ''}
                          fallback={project.name[0] || ''}
                          fallbackClassName="h-[40px] w-[40px]"
                          delayMs={600}
                          className="h-[40px] min-h-full w-[40px] min-w-[40px] uppercase"
                        />
                        <p className="font-inter font-medium text-slate-11 text-sm capitalize">
                          {project.name}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEditProject(project)}
                        className="cursor-pointer font-inter font-medium text-slate-11 text-sm"
                      >
                        {tHeader.edit}
                      </button>
                    </div>
                  ))}
              </div>
            </Dropdown.Item>
            {orderedProjects?.length > 3 && (
              <Dropdown.Item>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault()
                    setShowAllProjects((prev) => !prev)
                    router.invalidate()
                  }}
                  className="font-inter font-medium text-slate-9 text-sm"
                >
                  {showAllProjects
                    ? tHeader.less
                    : tHeader.more1 + dataProjects?.length + tHeader.more2}
                </button>
              </Dropdown.Item>
            )}
            {user?.access?.features?.plan_type === 'freemium' ? (
              <div className="w-full max-w-[352px]">
                <ExceededBanner
                  classNameBtn="min-w-full"
                  type="projects"
                  current={orderedProjects?.length || 0}
                  limit={1}
                />
              </div>
            ) : (
              <Button
                size="small"
                variant="outlined"
                onClick={() => {
                  void openCreateProjectModal()
                }}
                className="flex min-w-full items-center justify-between gap-3 bg-[#1F2123] text-white"
              >
                {tHeader.create}
                <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
                  <div className="flex items-center justify-center rounded-full bg-[#D4FF00] p-2">
                    <Icons.Plus className="h-4 w-4 stroke-[#1C2024] transition-colors" />
                  </div>
                </div>
              </Button>
            )}
          </Dropdown.Content>
        </Dropdown.Portal>
      </Dropdown.Root>
    )
  }, [isSuccessProject, dataProject, orderedProjects, showAllProjects])

  return (
    <LayoutContainer
      title={ProjectSelector}
      breadcrumb={breadcrumb}
      buttonChildren={<BadgeCommision />}
    >
      <Overview.Dashboard />
    </LayoutContainer>
  )
}
