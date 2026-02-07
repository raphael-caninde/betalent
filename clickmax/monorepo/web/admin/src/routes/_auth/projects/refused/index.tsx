import type { ListProjects2xxDataItemProject } from '@clickmax/admin-sdk'
/* eslint-disable check-file/folder-naming-convention */
import { Button, Icons, Input, Skeleton } from '@clickmax/ui'
import { createFileRoute } from '@tanstack/react-router'
import { debounce } from 'lodash'
import { useCallback } from 'react'
import { dateOrderList, nameOrderList } from '@/entities/projects/lib/filter-list'
import { useListProjectsQuery } from '@/entities/projects/model/use-list-projects-query'
import { useModeration } from '@/entities/workflow/moderation-workflow'
import {
  openProjectDetailDrawer,
  openProjectsFilterDrawer,
} from '@/features/lib/open-workflow-drawers'
import DropdownPortal from '@/shared/ui/dropdown-portal'
import { Search } from '@/shared/ui/icons'
import LayoutContainer from '@/shared/ui/layout-container'
import PaginationStates from '@/shared/ui/pagination-states'
import RadioGroup from '@/shared/ui/radio-group'
import StatusBadge from '@/shared/ui/status-badge'
import Table from '@/shared/ui/table'

const ProjectsRefusedPage = () => {
  const {
    actions,
    snapshot: { projectFilters },
  } = useModeration()

  const { data: projects, isLoading } = useListProjectsQuery({
    page: projectFilters.page,
    perPage: projectFilters.perPage,
    searchTerm: projectFilters.searchTerm,
    refused: projectFilters.refused,
    blocked: projectFilters.blocked,
    column: projectFilters.column,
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
        <div>
          <p className="text-center">Dias como destaque</p>
        </div>
      ),
    },
    {
      column: (
        <div>
          <p className="text-center">Quantidade de afiliados</p>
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
        <div className="flex w-full min-w-[180px] justify-center">
          <p>{item?.project?.daysAsFeatured}</p>
        </div>
      ),
    },
    {
      item: (
        <div className="flex w-full min-w-[180px] justify-center">
          <p>{item?.project?.numberOfAffiliates}</p>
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
      <LayoutContainer
        title="Projetos reprovados"
        breadcrumb={[
          {
            label: 'Voltar',
            link: '/projects',
          },
        ]}
      >
        <Skeleton className="h-[500px] w-full" />
      </LayoutContainer>
    )
  }

  return (
    <LayoutContainer
      title="Projetos reprovados"
      breadcrumb={[
        {
          label: 'Voltar',
          link: '/projects',
        },
      ]}
    >
      <div className="mt-10 rounded bg-white px-6 pt-8">
        <div>
          <div className="flex items-center gap-2 pb-6">
            <p className="font-semibold text-black-base text-lg leading-[120%]">
              Projetos reprovados
            </p>
            <div className="mr-4 items-center rounded-md border border-gray-300 px-[6px] text-center text-gray-700 text-xs leading-[150%]">
              {`${projects?.meta?.countItens ?? 0} projeto${
                (projects?.meta?.countItens ?? 0) === 1 ? '' : 's'
              }`}
            </div>
          </div>
        </div>
        <div className="flex w-full justify-end border-gray-200 border-y py-6">
          <div className="flex gap-4">
            <div className="flex max-h-[40px] min-w-[387px] gap-4 rounded-full border border-gray-200 px-[14px] py-[10px]">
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
                  isRefused: true,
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
      </div>

      {projects && projects?.data?.length > 0 && (
        <PaginationStates
          page={projectFilters.page ?? 1}
          perPage={projectFilters.perPage ?? 10}
          onChangePage={(page) =>
            actions.updateProjectFilters({
              page,
            })
          }
          onChangePerPage={(perPage) =>
            actions.updateProjectFilters({
              perPage,
            })
          }
          limitPages={projects?.meta?.countPages}
        />
      )}
    </LayoutContainer>
  )
}

export const Route = createFileRoute('/_auth/projects/refused/')({
  component: ProjectsRefusedPage,
})
