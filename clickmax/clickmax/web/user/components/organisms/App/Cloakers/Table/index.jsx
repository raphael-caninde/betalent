'use client'

import { PaginationStates, RadioGroup, Table as TablePrimitive } from '@/components/molecules'
import { useTranslations } from 'next-intl'
import { Checkbox, DropdownPortal } from '@/components/atoms'
import Inactive from '../Inactive'
import Active from '../Active'
import { cloakerActions } from '@/store/ducks/cloaker'
import Delete from '../Delete'
import HitList from '../HitList'
import { globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import { cloakerFiltersListActions, cloakerFiltersListStore } from '@/store/ducks/cloakerFiltersList'
import buildPayload from '@/utils/buildPayload'
import { useEffect } from 'react'
import { useParams } from 'next/navigation'

export default function Table ({ rows, options }) {
  const t = useTranslations('Cloakers.Table')

  const { cloakerFilterList, cloaker } = useSnapshot(globalStore)
  const { projectSlug } = useParams()

  const getCloakersList = () => {
    const keys = ['column', 'order', 'status']
    cloakerFiltersListActions.setPagination('page', 1)

    cloakerActions.listAll(buildPayload(keys, cloakerFilterList.filters, { projectSlug, page: 1, perPage: cloakerFilterList.filters.perPage }))
  }

  useEffect(() => {
    cloakerFiltersListActions.reset()
    cloakerActions.getCloakersFiltersList({ projectSlug })
  }, [])

  useEffect(() => {
    if (cloakerFilterList.filters.refetch) {
      getCloakersList()
      cloakerFiltersListActions.set('refetch', false)
    }
  }, [cloakerFilterList.filters.refetch])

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

  const createAtOrderList = [
    {
      id: 'DESC',
      title: t('descDate'),
    },
    {
      id: 'ASC',
      title: t('ascDate'),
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
            value={cloakerFilterList.filters.selectedOrder.name}
            onChange={(order) => {
              cloakerFilterList.setOrder('name', order)
            }}
            className="w-full"
          ></RadioGroup>
        </>
      ),
    },
  ]

  const filterByStatusOptions = [{
    component: cloaker.cloakerFiltersList.data?.status.map((item, index) => {
      const statusList = {
        true: t('active'),
        false: t('inactive'),
      }

      if (item.count > 0) {
        return (
          <div className='flex justify-between items-center' key={index}>
            <Checkbox
              id={`${index}-status`}
              checked={cloakerFilterList.filters.status.includes(item.key)}
              containerClass="mb-2"
              label={<div className="flex w-full max-w-[132px] truncate">{statusList[item.key]}</div>}
              onCheckedChange={(checked) => {
                if (checked) {
                  cloakerFiltersListActions.set('status', item.key)

                  return
                }
                cloakerFiltersListActions.remove('status', item.key)
              }}
            />
            <p className='text-xs font-bold text-heading bg-details-focus rounded p-1'>{item.count}+</p>
          </div>
        )
      }
      return null
    })
  }]

  const filterByCreatedAtOptions = [{
    component: <>
      <RadioGroup
        optionClass='mb-0 gap-2 cursor-pointer pb-2'
        itemsClass='items-center justify-center'
        textClass='!text-sm !text-subtitle'
        itens={createAtOrderList}
        value={cloakerFilterList.filters.selectedOrder.created_at}
        onChange={(order) => {
          cloakerFiltersListActions.setOrder('created_at', order)
        }}
        className="w-full"
      ></RadioGroup>
    </>
  }]

  const columns = [
    {
      column: (
        <DropdownPortal
          options={filterByNameOptions}
          controller={cloakerFilterList.filters.selectedFilters.includes('name')}
          closeFunction={() => cloakerFiltersListActions.removeOrder('name')}
          clearButtonFunction={() =>
            cloakerFiltersListActions.remove('selectedFilters', 'name', true)
          }
          confirmButtonFunction={() => {
            cloakerFiltersListActions.setSelected('selectedFilters', 'name')
            getCloakersList()
          }}
          buttonClass='gap-2 max-w-max flex'
        >
          <div className="flex cursor-pointer">{t('name')}</div>
        </DropdownPortal>
      ),
    },
    {
      column:
        <DropdownPortal
          options={filterByStatusOptions}
          controller={cloakerFilterList.filters.selectedFilters.includes('status')}
          closeFunction={() => cloakerFiltersListActions.resetSingleFilter('status')}
          clearButtonFunction={() => cloakerFiltersListActions.remove('selectedFilters', 'status', true)}
          confirmButtonFunction={() => {
            if (cloakerFilterList.filters.status.length > 0) {
              cloakerFiltersListActions.setSelected('selectedFilters', 'status')
            } else {
              cloakerFiltersListActions.remove('selectedFilters', 'status')
            }
            getCloakersList()
          }}
          buttonClass='gap-2 max-w-max flex'
        >
          <div className='flex cursor-pointer'>
            {t('status')}
          </div>
        </DropdownPortal>
    },
    {
      column: t('blockedAccesses')
    },
    {
      column: t('accessesReleased')
    },
    {
      column: t('totalHits')
    },
    {
      column:
        <DropdownPortal
          options={filterByCreatedAtOptions}
          controller={cloakerFilterList.filters.selectedFilters.includes('created_at')}
          closeFunction={() => cloakerFiltersListActions.removeOrder('created_at')}
          clearButtonFunction={() => cloakerFiltersListActions.remove('selectedFilters', 'created_at', true)}
          confirmButtonFunction={() => {
            cloakerFiltersListActions.setSelected('selectedFilters', 'created_at')
            getCloakersList()
          }}
          buttonClass='gap-2 max-w-max flex'
        >
          <div className='flex cursor-pointer'>
            {t('created')}
          </div>
        </DropdownPortal>
    },
  ]

  return (
    <div className='mt-8'>
      <TablePrimitive columns={columns} rows={rows} options={options} />

      {cloaker.listAll && cloaker.listAll.data?.length > 0 && (
        <PaginationStates
          page={cloakerFiltersListStore.filters.page}
          perPage={cloakerFiltersListStore.filters.perPage}
          onChangePage={page =>
            cloakerFiltersListActions.setPagination('page', page)
          }
          onChangePerPage={perPage =>
            cloakerFiltersListActions.setPagination('perPage', perPage)
          }
          limitPages={cloaker.listAll.meta.pages}
          limitItems={cloaker.listAll.meta.itens}
        />
      )}

      <Inactive />
      <Active />
      <Delete />
      <HitList/>
    </div>
  )
}
