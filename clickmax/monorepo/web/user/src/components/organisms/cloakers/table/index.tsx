import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Checkbox from '@/components/atoms/checkbox'
import DropdownPortal from '@/components/atoms/dropdown-portal'
import PaginationStates from '@/components/molecules/pagination-states'
import RadioGroup from '@/components/molecules/radio-group'
import TablePrimitive from '@/components/molecules/table'
import useRouterHook from '@/hook/use-router'
import type { CloakersListRequest } from '@/services/cloakers/cloakers-contracts'
import { useCloackerFiltersListQuery, useCloakerQuery } from '@/services/cloakers/use-cloaker-query'
import { cloakerFiltersActions, cloakerFiltersStore } from '@/store/ducks/cloaker-filters'
import buildPayload from '@/utils/buildPayload'

type TableOption = {
  icon: JSX.Element
  name: string
  onClick?: () => void
  link?: string
  event_label: string
  divide?: boolean
}
interface TableProps {
  rows?: { item: JSX.Element }[][]
  options?: TableOption[][]
}

export default function Table({ rows, options }: TableProps) {
  const { t: translations } = useTranslation()
  const t = translations('Cloakers.Table', { returnObjects: true })

  const { projectSlug } = useRouterHook()
  const keys = ['column', 'order', 'status']

  const {
    cloakerFiltersList: { filters },
  } = useSnapshot(cloakerFiltersStore)

  const { data: cloakersData } = useCloakerQuery({
    page: filters.page,
    perPage: filters.perPage,
    projectSlug,
    ...buildPayload(keys, filters),
  } as CloakersListRequest)

  const { data: cloakersFiltersListData } = useCloackerFiltersListQuery({
    projectSlug,
  })

  const getCloakersList = () => {
    cloakerFiltersActions.setPagination(1)

    cloakerFiltersActions.set('refetch', true)
  }

  useEffect(() => {
    if (filters.refetch) {
      cloakerFiltersActions.set('refetch', false)
    }
  }, [filters.refetch])

  const nameOrderList = [
    {
      id: 'ASC',
      title: t.asc,
    },
    {
      id: 'DESC',
      title: t.desc,
    },
  ]

  const createAtOrderList = [
    {
      id: 'DESC',
      title: t.descDate,
    },
    {
      id: 'ASC',
      title: t.ascDate,
    },
  ]

  const filterByNameOptions = [
    {
      component: (
        <>
          <RadioGroup
            optionClass="mb-0 gap-2 cursor-pointer p-2"
            itemsClass="items-center justify-center"
            textClass="!text-sm !text-subtitle"
            itens={nameOrderList}
            value={filters.selectedOrder.name || ''}
            onChange={(order) => {
              cloakerFiltersActions.setOrder('name', order as string)
            }}
            className="w-full"
          />
        </>
      ),
    },
  ]

  const filterByStatusOptions = [
    {
      component: cloakersFiltersListData?.status.map((item, index: number) => {
        const statusList: { [key: string]: string } = {
          true: t.active,
          false: t.inactive,
        }

        if (item.count > 0) {
          return (
            <div className="flex items-center justify-between" key={item.count}>
              <Checkbox
                id={`${index}-status`}
                checked={filters.status.includes(String(item.key))}
                containerClass="mb-2"
                label={
                  <div className="flex w-full max-w-[132px] truncate">
                    {statusList[String(item.key)]}
                  </div>
                }
                onCheckedChange={(checked) => {
                  if (checked) {
                    cloakerFiltersActions.set('status', String(item.key))
                    return
                  }

                  cloakerFiltersActions.remove('status', String(item.key))
                }}
              />
              <p className="rounded bg-details-focus p-1 font-bold text-heading text-xs">
                {item.count}+
              </p>
            </div>
          )
        }
        return null
      }),
    },
  ]

  const filterByCreatedAtOptions = [
    {
      component: (
        <>
          <RadioGroup
            optionClass="mb-0 gap-2 cursor-pointer pb-2"
            itemsClass="items-center justify-center"
            textClass="!text-sm !text-subtitle"
            itens={createAtOrderList}
            value={filters.selectedOrder.created_at || ''}
            onChange={(order) => {
              cloakerFiltersActions.setOrder('created_at', order as string)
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
          options={filterByNameOptions}
          controller={filters.selectedFilters.includes('name')}
          closeFunction={() => cloakerFiltersActions.removeOrder('name')}
          clearButtonFunction={() => cloakerFiltersActions.remove('selectedFilters', 'name')}
          confirmButtonFunction={() => {
            cloakerFiltersActions.setSelected('selectedFilters', 'name')
            getCloakersList()
          }}
          buttonClass="gap-2 max-w-max flex"
        >
          <div className="flex cursor-pointer">{t.name}</div>
        </DropdownPortal>
      ),
    },
    {
      column: (
        <DropdownPortal
          options={filterByStatusOptions}
          controller={filters.selectedFilters.includes('status')}
          closeFunction={() => cloakerFiltersActions.resetSingleFilter('status')}
          clearButtonFunction={() => cloakerFiltersActions.remove('selectedFilters', 'status')}
          confirmButtonFunction={() => {
            if (filters.status.length > 0) {
              cloakerFiltersActions.setSelected('selectedFilters', 'status')
            } else {
              cloakerFiltersActions.remove('selectedFilters', 'status')
            }
            getCloakersList()
          }}
          buttonClass="gap-2 max-w-max flex"
        >
          <div className="flex cursor-pointer">{t.status}</div>
        </DropdownPortal>
      ),
    },
    {
      column: t.blockedAccesses,
    },
    {
      column: t.accessesReleased,
    },
    {
      column: t.totalHits,
    },
    {
      column: (
        <DropdownPortal
          options={filterByCreatedAtOptions}
          controller={filters.selectedFilters.includes('created_at')}
          closeFunction={() => cloakerFiltersActions.removeOrder('created_at')}
          clearButtonFunction={() => cloakerFiltersActions.remove('selectedFilters', 'created_at')}
          confirmButtonFunction={() => {
            cloakerFiltersActions.setSelected('selectedFilters', 'created_at')
            getCloakersList()
          }}
          buttonClass="gap-2 max-w-max flex"
        >
          <div className="flex cursor-pointer">{t.created}</div>
        </DropdownPortal>
      ),
    },
  ]

  return (
    <div className="mt-8">
      <TablePrimitive columns={columns} rows={rows || []} options={options} />

      {cloakersData && cloakersData?.data?.length > 0 && (
        <PaginationStates
          page={filters.page}
          perPage={filters.perPage}
          onChangePage={(page) => cloakerFiltersActions.setPagination(page)}
          onChangePerPage={(perPage) => cloakerFiltersActions.setPerPage(perPage)}
          limitPages={cloakersData?.meta?.countPages}
        />
      )}
    </div>
  )
}
