'use client'

import { PaginationStates, RadioGroup, Table as TablePrimitive } from '@/components/molecules'
import { useTranslations } from 'next-intl'
import { Checkbox, DropdownPortal } from '@/components/atoms'
import { ActiveModal, InactiveModal } from '..'
import { funnelActions } from '@/store/ducks/funnel'
import DeleteModal from '../DeleteModal'
import { globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import { funnelFiltersActions, funnelFiltersStore } from '@/store/ducks/funnelFilters'
import buildPayload from '@/utils/buildPayload'
import { useEffect } from 'react'
import { useParams } from 'next/navigation'
import DuplicateModal from '../DuplicateModal'

export default function Table ({ rows, options }) {
  const t = useTranslations('Funnels.Table')

  const { funnelFilters, funnel } = useSnapshot(globalStore)

  const { projectSlug } = useParams()

  const getFunnelList = () => {
    const keys = ['column', 'order', 'projectId', 'origin', 'status']
    funnelFiltersActions.setPagination('page', 1)

    funnelActions.listAll(
      buildPayload(keys, funnelFilters.filters, {
        projectSlug,
        page: 1,
        perPage: funnelFilters.filters.perPage,
      })
    )
  }

  useEffect(() => {
    funnelFiltersActions.reset()
    funnelActions.getFunnelsFilters({ projectSlug })
  }, [])

  useEffect(() => {
    if (funnelFilters.filters.refetch) {
      getFunnelList()
      funnelFiltersActions.set('refetch', false)
    }
  }, [funnelFilters.filters.refetch])

  const nameOrderList = [
    {
      id: 'ASC',
      title: t('asc'),
    },
    {
      id: 'DESC',
      title: t('desc'),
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
            value={funnelFilters.filters.selectedOrder.name}
            onChange={(order) => {
              funnelFiltersActions.setOrder('name', order)
            }}
            className="w-full"
          ></RadioGroup>
        </>
      ),
    },
  ]

  const filterByStatusOptions = [
    {
      component: funnel.funnelFilters.data?.status.map((item, index) => {
        const statusList = {
          true: t('active'),
          false: t('inactive'),
        }

        if (item.count > 0) {
          return (
            <div className="flex justify-between items-center" key={index}>
              <Checkbox
                id={`${index}-status`}
                checked={funnelFilters.filters.status.includes(item.key)}
                containerClass="mb-2"
                label={
                  <div className="flex w-full max-w-[132px] truncate">
                    {statusList[item.key]}
                  </div>
                }
                onCheckedChange={(checked) => {
                  if (checked) {
                    funnelFiltersActions.set('status', item.key)

                    return
                  }
                  funnelFiltersActions.remove('status', item.key)
                }}
              />
              <p className="text-xs font-bold text-heading bg-details-focus rounded p-1">
                {item.count}+
              </p>
            </div>
          )
        }
        return null
      }),
    },
  ]

  const columns = [
    {
      column: (
        <DropdownPortal
          options={filterByNameOptions}
          controller={funnelFilters.filters.selectedFilters.includes('name')}
          closeFunction={() => funnelFiltersActions.removeOrder('name')}
          clearButtonFunction={() =>
            funnelFiltersActions.remove('selectedFilters', 'name', true)
          }
          confirmButtonFunction={() => {
            funnelFiltersActions.setSelected('selectedFilters', 'name')
            getFunnelList()
          }}
          buttonClass='max-w-max gap-2 flex'
        >
          <div className="flex cursor-pointer">{t('name')}</div>
        </DropdownPortal>
      ),
    },
    {
      column: (
        <DropdownPortal
          options={filterByStatusOptions}
          controller={funnelFilters.filters.selectedFilters.includes('status')}
          closeFunction={() => funnelFiltersActions.resetSingleFilter('status')}
          clearButtonFunction={() =>
            funnelFiltersActions.remove('selectedFilters', 'status', true)
          }
          confirmButtonFunction={() => {
            if (funnelFilters.filters.status.length > 0) {
              funnelFiltersActions.setSelected('selectedFilters', 'status')
            } else {
              funnelFiltersActions.remove('selectedFilters', 'status')
            }
            getFunnelList()
          }}
          buttonClass='max-w-max gap-2 flex'
        >
          <div className="flex cursor-pointer">{t('status')}</div>
        </DropdownPortal>
      ),
    },
    {
      column: t('link'),
    },
    {
      column: t('pages'),
    },
    {
      column: t('uniqueVisitors'),
    },
    {
      column: t('pageViews'),
    },
  ]

  return (
    <div className="mt-8">
      <TablePrimitive columns={columns} rows={rows} options={options} />

      {funnel.listAll && funnel.listAll.data?.length > 0 && (
        <PaginationStates
          page={funnelFiltersStore.filters.page}
          perPage={funnelFiltersStore.filters.perPage}
          onChangePage={page =>
            funnelFiltersActions.setPagination('page', page)
          }
          onChangePerPage={perPage =>
            funnelFiltersActions.setPagination('perPage', perPage)
          }
          limitPages={funnel.listAll.meta.pages}
          limitItems={funnel.listAll.meta.itens}
        />
      )}

      <InactiveModal />
      <ActiveModal />
      <DeleteModal />
      <DuplicateModal />
    </div>
  )
}
