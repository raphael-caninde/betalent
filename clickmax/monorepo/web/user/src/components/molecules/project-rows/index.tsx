import { Dropdown } from '@clickmax/ui'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import Switch from '@/components/atoms/switch'
import useRouterHook from '@/hook/use-router'
import type { Project } from '@/services/projects/projects-contract'
import { cn } from '@/shared/lib/classnames'
import { openDeleteProjectModal, openSharedNameModal } from '@/store/modals/open-modals'

export type ProjectRow = {
  item: JSX.Element
  className?: string
}[]

export function useProjectRows(projects: Project[] | undefined): ProjectRow[] | undefined {
  const { orgSlug } = useRouterHook()
  const navigate = useNavigate()
  const { t: translations } = useTranslation()
  const t = translations('Project', { returnObjects: true })

  function menu(project: Project) {
    return [
      {
        id: 'menu-edit',
        action: () => {
          void navigate({
            to: `/${orgSlug}/creator/projects/${project.slug}`,
            params: {
              projectSlug: project.slug,
              projectId: project.id,
            },
          })
        },
        label: t.Table.edit,
        icon: IconsAtoms.Edit,
        close: true,
        show: true,
      },
      {
        id: 'menu-delete',
        action: () => {
          void openDeleteProjectModal(project.name, project.slug)
        },
        label: t.Table.delete,
        icon: IconsAtoms.Delete,
        danger: true,
        close: true,
        show: true,
      },
    ]
  }

  return projects?.map((project) => {
    return [
      {
        item: (
          <div className="flex w-full min-w-[580px] items-center justify-between">
            <div className="flex items-center justify-center gap-4">
              <div className="flex w-full flex-row items-center gap-4">
                <div className="flex size-12 items-center justify-center rounded-lg shadow-table-row">
                  <IconsAtoms.Folder2 width={22} height={22} />
                </div>
                <span className="font-bold font-plus-jakarta-sans text-[#00AEFF] text-base leading-tight">
                  {project.name}
                </span>
              </div>
            </div>

            <Dropdown.Root>
              <Dropdown.Trigger>
                <div className="cursor-pointer rounded-full bg-[#000000]/[.04] p-1.5">
                  <IconsAtoms.Dots className="h-4 w-4 stroke-[#1f2123]" />
                </div>
              </Dropdown.Trigger>
              <Dropdown.Portal>
                <Dropdown.Content
                  arrowPadding={500}
                  side="left"
                  sideOffset={5}
                  className="z-30 flex min-w-[250px] flex-col gap-1 rounded-2xl bg-[#FCFCFD] p-2 shadow-[0px_1px_3px_0px_rgba(28,32,36,0.07),_0px_12px_24px_0px_rgba(28,32,36,0.08),_inset_1px_3px_0px_0px_rgba(255,255,255,0.25)] outline outline-1 outline-[#F0F0F3]"
                >
                  {menu(project).map((item) => {
                    const Component = 'button'

                    return (
                      <Dropdown.Item
                        key={item.id}
                        className="flex cursor-pointer items-center justify-start gap-2 rounded-xl px-3 py-2 hover:bg-[#000000]/[2%]"
                        onSelect={(e) => {
                          if (item.action) {
                            e.preventDefault()
                            void item.action()
                          }
                        }}
                        asChild
                      >
                        <Component>
                          <div className="flex h-6 w-6 items-center justify-center">
                            <item.icon
                              className={cn('h-4 w-4 stroke-[#697077]', {
                                'stroke-[#C5004C]': item.danger,
                              })}
                            />
                          </div>
                          <span
                            className={cn('flex-1 text-left font-inter text-[#697077] text-sm', {
                              'text-[#C5004C]': item.danger,
                            })}
                          >
                            {item.label}
                          </span>
                        </Component>
                      </Dropdown.Item>
                    )
                  })}
                  <Dropdown.Arrow className="fill-white" />
                </Dropdown.Content>
              </Dropdown.Portal>
            </Dropdown.Root>
          </div>
        ),
        className:
          'min-w-[580px] w-full border-[#EFF1F2] border-r-2 sm:sticky sm:mr-[2px] sm:rounded-r-[4px]',
        noLink: true,
      },
      {
        item: <p className="text-center">Ontem, às 09:14</p>,
        className: 'flex items-center justify-center w-[180px] min-w-[180px]',
      },
      {
        item: <p className="text-center">0</p>,
        className: 'flex items-center justify-center w-[180px] min-w-[180px]',
      },
      {
        item: (
          <div className="flex items-center justify-center">
            <Switch
              enabled={false}
              hasIcon
              size="medium"
              onChange={() => openSharedNameModal(project.id, project.name)}
            />
          </div>
        ),
        className: 'flex items-center justify-center w-[180px] min-w-[180px]',
      },
    ]
  })
}
