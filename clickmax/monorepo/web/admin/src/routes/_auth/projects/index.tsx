import type { ListProjects2xxDataItemProject } from '@clickmax/admin-sdk'
/* eslint-disable check-file/folder-naming-convention */
import { Button, Icons, Input, Skeleton } from '@clickmax/ui'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { debounce } from 'lodash'
import { useCallback } from 'react'
import { dateOrderList, nameOrderList } from '@/entities/projects/lib/filter-list'
import { useListProjectsQuery } from '@/entities/projects/model/use-list-projects-query'
import { useModeration } from '@/entities/workflow/moderation-workflow'
import {
  openProjectDetailDrawer,
  openProjectsFilterDrawer,
} from '@/features/lib/open-workflow-drawers'
import { cn } from '@/shared/lib/classnames'
import DropdownPortal from '@/shared/ui/dropdown-portal'
import { Search } from '@/shared/ui/icons'
import LayoutContainer from '@/shared/ui/layout-container'
import PaginationStates from '@/shared/ui/pagination-states'
import RadioGroup from '@/shared/ui/radio-group'
import StatusBadge from '@/shared/ui/status-badge'
import Table from '@/shared/ui/table'
import { TableBoxShadow } from '@/shared/ui/table-box-shadow'

const ProjectsPage = () => {
  const navigate = useNavigate()
  const {
    actions,
    snapshot: { projectFilters },
  } = useModeration()

  const { data: projects, isLoading } = useListProjectsQuery({
    page: projectFilters.page,
    perPage: projectFilters.perPage,
    searchTerm: projectFilters.searchTerm,
    column: projectFilters.column,
    pending: projectFilters.pending,
    approved: projectFilters.approved,
    order: projectFilters.order,
  })

  const openProjectDetailDrawerModeration = (
    id: string,
    projectList: ListProjects2xxDataItemProject[],
  ) => {
    actions.addNextModerationProjects(projectList, id)
    void openProjectDetailDrawer()
  }

  const debouncedSave = useCallback(
    debounce((value: string) => {
      actions.updateProjectFilters({
        searchTerm: value,
      })
    }, 1000),
    [actions],
  )

  const filterByRequestDateOptions = [
    {
      component: (
        <>
          <RadioGroup
            optionClass="mb-0 gap-2 cursor-pointer p-2"
            itemsClass="items-center justify-center"
            textClass="!text-sm !text-subtitle"
            itens={dateOrderList}
            value={projectFilters.order ?? ''}
            onChange={(order) => {
              actions.updateProjectFilters({
                order: order as 'asc' | 'desc',
                column: 'requestDate',
              })
            }}
            className="w-full"
          />
        </>
      ),
    },
  ]

  const filterByStatusOptions = [
    {
      component: (
        <>
          <RadioGroup
            optionClass="mb-0 gap-2 cursor-pointer p-2"
            itemsClass="items-center justify-center"
            textClass="!text-sm !text-subtitle"
            itens={nameOrderList}
            value={projectFilters.order ?? ''}
            onChange={(order) => {
              actions.updateProjectFilters({
                order: order as 'asc' | 'desc',
                column: 'status',
              })
            }}
            className="w-full"
          />
        </>
      ),
    },
  ]

  const columns = [
    {
      column: (
        <DropdownPortal
          options={filterByRequestDateOptions}
          controller={projectFilters.column === 'requestDate'}
          closeFunction={() => {
            actions.removeProjectFilters('order')
            actions.removeProjectFilters('column')
          }}
          clearButtonFunction={() => {
            actions.removeProjectFilters('order')
            actions.removeProjectFilters('column')
          }}
          confirmButtonFunction={() => {
            if (projectFilters.order) {
              actions.updateProjectFilters({
                order: projectFilters.order,
                column: 'requestDate',
              })
            }
          }}
          buttonClass="flex gap-2"
        >
          <div className="flex cursor-pointer">Data de envio</div>
        </DropdownPortal>
      ),
    },
    {
      column: 'Produtor e projeto',
    },
    {
      column: (
        <DropdownPortal
          options={filterByStatusOptions}
          controller={projectFilters.column === 'status'}
          closeFunction={() => {
            actions.removeProjectFilters('order')
            actions.removeProjectFilters('column')
          }}
          clearButtonFunction={() => {
            actions.removeProjectFilters('order')
            actions.removeProjectFilters('column')
          }}
          confirmButtonFunction={() => {
            if (projectFilters.order) {
              actions.updateProjectFilters({
                order: projectFilters.order,
                column: 'status',
              })
            }
          }}
          buttonClass="flex gap-2"
        >
          <div className="flex cursor-pointer">Status</div>
        </DropdownPortal>
      ),
    },
    {
      column: (
        <div className="text-center">
          <p>Total de projetos aprovados</p>
        </div>
      ),
    },
    {
      column: (
        <div className="text-center">
          <p>Total de projetos reprovados</p>
        </div>
      ),
    },
    {
      column: 'Ações',
    },
  ]

  const rows = projects?.data?.map((item) => [
    {
      item: (
        <div className="w-full min-w-[136px]">
          <p>{item?.project?.requestDate}</p>
        </div>
      ),
    },
    {
      item: (
        <div className="flex w-full min-w-[190px] flex-col">
          <p className="max-w-[200px] truncate font-medium text-black-base text-sm leading-[120%]">
            {item?.owner?.name}
          </p>
          <p className="max-w-[200px] truncate font-medium text-gray-500 text-sm leading-[150%]">
            Projeto: {item?.project?.name}
          </p>
        </div>
      ),
    },
    {
      item: (
        <div className="flex w-full min-w-[150px]">
          <StatusBadge status={item?.project?.status} variant="project" />
        </div>
      ),
    },
    {
      item: (
        <div className="flex w-full min-w-[200px] justify-center">
          <p>{item?.owner?.approvedProjects}</p>
        </div>
      ),
    },
    {
      item: (
        <div className="flex w-full min-w-[200px] justify-center">
          <p>{item?.owner?.refusedProjects}</p>
        </div>
      ),
    },
    {
      item: (
        <div className="flex w-full min-w-[136px]">
          <Button
            className="flex max-h-[40px] items-center"
            size="small"
            variant="outlined"
            onClick={() => {
              openProjectDetailDrawerModeration(
                item?.project?.id,
                projects?.data?.map((info) => info?.project),
              )
            }}
          >
            Analisar projeto
          </Button>
        </div>
      ),
    },
  ])

  if (isLoading) {
    return (
      <LayoutContainer title="Moderação de afiliados">
        <div className="flex flex-col gap-4">
          <div className="flex gap-2">
            <Skeleton className="h-[150px] w-full" />
            <Skeleton className="h-[150px] w-full" />
            <Skeleton className="h-[150px] w-full" />
          </div>
          <Skeleton className="h-[500px] w-full" />
        </div>
      </LayoutContainer>
    )
  }

  const cards = [
    {
      title: 'Projetos em destaque',
      description: 'Modere os projetos que estão em destaque no Marketplace do Clickmax',
      button: 'Gerenciar destaques',
      link: '/projects/featured',
    },
    {
      title: 'Produtores em destaque',
      description: 'Gerencie os produtores que estão em destaque com projetos aprovados',
      button: 'Gerenciar produtores',
      link: '/projects/owners',
    },
    {
      title: 'Projetos reprovados',
      description: 'Gerencie os projetos que foram reprovados pela moderação',
      button: 'Gerenciar projetos',
      link: '/projects/refused',
    },
  ]

  return (
    <LayoutContainer title="Moderação de afiliados">
      <div className="m-auto min-h-screen w-full max-w-[1920px] px-6 pb-10 pl-[40px]">
        <div className="flex gap-6 pt-7">
          {cards.map((card, index) => (
            <>
              <div key={index} className="flex max-w-[320px] flex-col rounded-2xl bg-white p-8">
                <div
                  className={cn('flex max-w-[230px] flex-col gap-4', {
                    'gap-8': index === 2,
                  })}
                >
                  <p className="font-semibold text-2xl text-black-base">{card.title}</p>
                  <p className="font-medium text-black-base text-sm">{card.description}</p>
                </div>
                <Button
                  variant="outlined"
                  className={cn('mt-10 min-w-[200px]', {
                    'mt-[75px]': index === 2,
                  })}
                  onClick={() => {
                    void navigate({ to: card.link })
                  }}
                >
                  <p className="font-semibold text-xs">{card.button}</p>
                </Button>
              </div>
            </>
          ))}
        </div>

        <TableBoxShadow className="mt-10 rounded-2xl pt-8">
          <div>
            <div className="flex items-center gap-2 pb-6">
              <p className="font-semibold text-black-base text-lg leading-[120%]">
                Projetos com afiliação solicitada
              </p>
              <div className="mr-4 items-center rounded-md border border-gray-300 px-[6px] text-center text-gray-700 text-xs leading-[150%]">
                {`${projects?.meta?.countItens ?? 0} resultado${
                  (projects?.meta?.countItens ?? 0) === 1 ? '' : 's'
                }`}
              </div>
            </div>
          </div>
          <div className="flex w-full justify-end border-gray-200 border-y py-6">
            <div className="flex gap-4">
              <div className="flex max-h-[40px] min-w-[387px] gap-4 rounded-full border border-gray-200 bg-white px-[14px] py-[10px]">
                <Input.Adornment className="rounded-r-none rounded-l-[32px] border-none bg-white p-0">
                  <Search width={20} height={20} className="stroke-black-base" />
                </Input.Adornment>
                <Input.Field
                  className="min-h-full rounded-l-none p-0 shadow-none ring-0"
                  placeholder="Pesquisar"
                  defaultValue={projectFilters.searchTerm}
                  onChange={(e) => {
                    debouncedSave(e.target.value)
                  }}
                />
              </div>
              <Button
                className="flex max-h-[40px] items-center gap-1"
                size="small"
                variant="outlined"
                onClick={() => {
                  void openProjectsFilterDrawer({
                    showProjectStatus: true,
                  })
                }}
              >
                <Icons.Filters
                  width={20}
                  height={20}
                  className="stroke-black-base transition-colors"
                />
                Filtrar
              </Button>
            </div>
          </div>

          {rows && rows.length > 0 && (
            <div>
              <Table columns={columns} rows={rows} />
            </div>
          )}

          {projects && projects?.data?.length > 0 && (
            <PaginationStates
              page={projectFilters.page ?? 1}
              perPage={projectFilters.perPage ?? 10}
              onChangePage={(page) =>
                actions.updateProjectFilters({
                  ...projectFilters,
                  page,
                })
              }
              onChangePerPage={(perPage) =>
                actions.updateProjectFilters({
                  ...projectFilters,
                  perPage,
                })
              }
              limitPages={projects?.meta?.countPages}
            />
          )}
        </TableBoxShadow>
      </div>
    </LayoutContainer>
  )
}

export const Route = createFileRoute('/_auth/projects/')({
  component: ProjectsPage,
})
