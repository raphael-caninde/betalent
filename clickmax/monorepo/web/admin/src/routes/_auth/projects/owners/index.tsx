import type { ListOwnersParams } from '@clickmax/admin-sdk'
/* eslint-disable check-file/folder-naming-convention */
import { Button, Input, Skeleton } from '@clickmax/ui'
import { createFileRoute } from '@tanstack/react-router'
import { debounce } from 'lodash'
import { useCallback, useState } from 'react'
import { useListOwnersQuery } from '@/entities/owner/model/use-get-owners-query'
import { useUpdateFeaturedOwnerMutation } from '@/entities/owner/model/use-update-featured-owner'
import { dateOrderList, nameOrderList } from '@/entities/projects/lib/filter-list'
import { cn } from '@/shared/lib/classnames'
import DropdownPortal from '@/shared/ui/dropdown-portal'
import { Search } from '@/shared/ui/icons'
import LayoutContainer from '@/shared/ui/layout-container'
import PaginationStates from '@/shared/ui/pagination-states'
import RadioGroup from '@/shared/ui/radio-group'
import StatusBadge from '@/shared/ui/status-badge'
import Table from '@/shared/ui/table'

const ProjectsFeaturedOwnerPage = () => {
  const [filters, setFilters] = useState<ListOwnersParams>({
    page: 1,
    perPage: 10,
    searchTerm: '',
    order: undefined,
    column: undefined,
  })

  const { data: owners, isLoading } = useListOwnersQuery({
    page: filters.page,
    perPage: filters.perPage,
    searchTerm: filters.searchTerm,
    order: filters.order,
    column: filters.column,
  })

  const { mutate: updateFeaturedOwner } = useUpdateFeaturedOwnerMutation()

  const debouncedSave = useCallback(
    debounce((value: string) => {
      setFilters((prevFilters) => ({
        ...prevFilters,
        searchTerm: value,
      }))
    }, 1000),
    [setFilters],
  )

  const filterByDateOptions = [
    {
      component: (
        <>
          <RadioGroup
            optionClass="mb-0 gap-2 cursor-pointer p-2"
            itemsClass="items-center justify-center"
            textClass="!text-sm !text-subtitle"
            itens={dateOrderList}
            value={filters.order ?? ''}
            onChange={(order) => {
              setFilters((prevFilters) => ({
                ...prevFilters,
                order: order as 'asc' | 'desc' | undefined,
                column: 'featuredAt',
              }))
            }}
            className="w-full"
          />
        </>
      ),
    },
  ]

  const filterByName = [
    {
      component: (
        <>
          <RadioGroup
            optionClass="mb-0 gap-2 cursor-pointer p-2"
            itemsClass="items-center justify-center"
            textClass="!text-sm !text-subtitle"
            itens={nameOrderList}
            value={filters.order ?? ''}
            onChange={(order) => {
              setFilters((prevFilters) => ({
                ...prevFilters,
                order: order as 'asc' | 'desc' | undefined,
                column: 'firstName',
              }))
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
          options={filterByDateOptions}
          controller={filters.column === 'featuredAt'}
          closeFunction={() => {
            setFilters((prevFilters) => ({
              ...prevFilters,
              order: undefined,
              column: undefined,
            }))
          }}
          clearButtonFunction={() => {
            setFilters((prevFilters) => ({
              ...prevFilters,
              order: undefined,
              column: undefined,
            }))
          }}
          confirmButtonFunction={() => {
            if (filters.order) {
              setFilters((prevFilters) => ({
                ...prevFilters,
                order: filters.order,
                column: 'featuredAt',
              }))
            }
          }}
          buttonClass="flex gap-2"
        >
          <div className="flex cursor-pointer">Data de envio</div>
        </DropdownPortal>
      ),
    },
    {
      column: (
        <DropdownPortal
          options={filterByName}
          controller={filters.column === 'firstName'}
          closeFunction={() => {
            setFilters((prevFilters) => ({
              ...prevFilters,
              order: undefined,
              column: undefined,
            }))
          }}
          clearButtonFunction={() => {
            setFilters((prevFilters) => ({
              ...prevFilters,
              order: undefined,
              column: undefined,
            }))
          }}
          confirmButtonFunction={() => {
            if (filters.order) {
              setFilters((prevFilters) => ({
                ...prevFilters,
                order: filters.order,
                column: 'firstName',
              }))
            }
          }}
          buttonClass="flex gap-2"
        >
          <div className="flex cursor-pointer">Produtor</div>
        </DropdownPortal>
      ),
    },
    {
      column: 'Status',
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

  const rows = owners?.data?.map((item) => [
    {
      item: (
        <div className="w-full min-w-[136px]">
          <p>{item?.requestDate}</p>
        </div>
      ),
    },
    {
      item: (
        <div className="flex w-full min-w-[190px] flex-col">
          <p className="max-w-[200px] truncate font-medium text-black-base text-sm leading-[120%]">
            {item?.name}
          </p>
          <p className="max-w-[200px] truncate font-medium text-gray-500 text-sm leading-[150%]">
            {item?.email}
          </p>
        </div>
      ),
    },
    {
      item: (
        <div className="flex w-full min-w-[150px]">
          <StatusBadge status={item?.isFeatured ? 'featured' : item?.status} variant="project" />
        </div>
      ),
    },
    {
      item: (
        <div className="flex w-full min-w-[180px] justify-center">
          <p>{item?.daysAsFeatured}</p>
        </div>
      ),
    },
    {
      item: (
        <div className="flex w-full min-w-[180px] justify-center">
          <p>{item?.numberOfAffiliates}</p>
        </div>
      ),
    },
    {
      item: (
        <div className="flex w-full min-w-[140px] max-w-[140px] whitespace-nowrap">
          <Button
            className={cn('flex max-h-[40px] items-center text-[12px]', {
              'bg-[#CC2C26]': item?.isFeatured,
            })}
            size="small"
            variant="solid"
            onClick={() => {
              updateFeaturedOwner({
                id: item?.id,
                updateFeaturedOwnerBody: {
                  isFeatured: !item?.isFeatured,
                },
              })
              item.isFeatured = !item.isFeatured
            }}
          >
            {item?.isFeatured ? 'Remover destaque' : 'Adicionar destaque'}
          </Button>
        </div>
      ),
    },
  ])

  if (isLoading) {
    return (
      <LayoutContainer
        title="Produtores em destaque"
        description="Produtores que recebem badges de destaque em seus projetos ou perfis"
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
      title="Produtores em destaque"
      description="Produtores que recebem badges de destaque em seus projetos ou perfis"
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
              Projetos aprovados
            </p>
            <div className="mr-4 items-center rounded-md border border-gray-300 px-[6px] text-center text-gray-700 text-xs leading-[150%]">
              {`${owners?.meta?.countItens ?? 0} projeto${
                (owners?.meta?.countItens ?? 0) === 1 ? '' : 's'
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
                defaultValue={filters.searchTerm}
                onChange={(e) => {
                  debouncedSave(e.target.value)
                }}
              />
            </div>
          </div>
        </div>

        {rows && rows.length > 0 && (
          <div>
            <Table columns={columns} rows={rows} />
          </div>
        )}
      </div>

      {owners && owners?.data?.length > 0 && (
        <PaginationStates
          page={filters.page ?? 1}
          perPage={filters.perPage ?? 10}
          onChangePage={(page) =>
            setFilters((prevFilters) => ({
              ...prevFilters,
              page,
            }))
          }
          onChangePerPage={(perPage) =>
            setFilters((prevFilters) => ({
              ...prevFilters,
              perPage,
            }))
          }
          limitPages={owners?.meta?.countPages}
        />
      )}
    </LayoutContainer>
  )
}

export const Route = createFileRoute('/_auth/projects/owners/')({
  component: ProjectsFeaturedOwnerPage,
})
