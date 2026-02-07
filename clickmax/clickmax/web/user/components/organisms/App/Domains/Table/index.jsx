'use client'

import { PaginationStates, RadioGroup, Table as TablePrimitive } from '@/components/molecules'
import { useTranslations } from 'next-intl'
import { Checkbox, DropdownPortal } from '@/components/atoms'
import { domainActions } from '@/store/ducks/domain'
import { useEffect } from 'react'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { domainFiltersActions } from '@/store/ducks/domainFilters'
import buildPayload from '@/utils/buildPayload'

export default function Table ({ rows, options }) {
  const t = useTranslations('Domains')

  const { domainFilters, domain } = useSnapshot(globalStore)

  const getDomainList = () => {
    const keys = ['column', 'order', 'projectId', 'origin', 'status']
    domainFiltersActions.setPagination('page', 1)

    domainActions.listAll(buildPayload(keys, domainFilters.filters, { page: 1, perPage: domainFilters.filters.perPage }))
  }

  useEffect(() => {
    domainFiltersActions.reset()
    domainActions.getDomainsFilters()
  }, [])

  useEffect(() => {
    if (domainFilters.filters.refetch) {
      getDomainList()
      domainFiltersActions.set('refetch', false)
    }
  }, [domainFilters.filters.refetch])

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

  const filterByNameOptions = [{
    component: <>
      <RadioGroup
        optionClass='mb-0 gap-2 cursor-pointer p-2'
        itemsClass='items-center justify-center'
        textClass='!text-sm !text-subtitle'
        itens={nameOrderList}
        value={domainFilters.filters.selectedOrder.name}
        onChange={(order) => {
          domainFiltersActions.setOrder('name', order)
        }}
        className="w-full"
      ></RadioGroup>
    </>
  }]

  const filterByCreatedAtOptions = [{
    component: <>
      <RadioGroup
        optionClass='mb-0 gap-2 cursor-pointer pb-2'
        itemsClass='items-center justify-center'
        textClass='!text-sm !text-subtitle'
        itens={createAtOrderList}
        value={domainFilters.filters.selectedOrder.created_at}
        onChange={(order) => {
          domainFiltersActions.setOrder('created_at', order)
        }}
        className="w-full"
      ></RadioGroup>
    </>
  }]

  const filterByStatusOptions = [{
    component: domain.domainsFilters.data?.status.map((item, index) => {
      const statusList = {
        connected: t('Body.connected'),
        connecting: t('Body.connecting'),
        detached: t('Body.notFount'),
        disconnected: t('Body.disconnected')
      }

      if (item.count > 0) {
        return (
          <div className='flex justify-between items-center' key={index}>
            <Checkbox
              id={`${index}-status`}
              checked={domainFilters.filters.status.includes(item.key)}
              containerClass="mb-2"
              label={<div className="flex w-full max-w-[132px] truncate">{statusList[item.key] ? statusList[item.key] : item.key}</div>}
              onCheckedChange={(checked) => {
                if (checked) {
                  domainFiltersActions.set('status', item.key)

                  return
                }
                domainFiltersActions.remove('status', item.key)
              }}
            />
            <p className='text-xs font-bold text-heading bg-details-focus rounded p-1'>{item.count}+</p>
          </div>
        )
      }
      return null
    })
  }]

  const filterByOriginOptions = [{
    component: domain.domainsFilters.data?.origin.map((item, index) => {
      if (item.count > 0) {
        return (
          <div className='flex justify-between items-center' key={index}>
            <Checkbox
              id={`${index}-origin`}
              checked={domainFilters.filters.origin.includes(item.key)}
              containerClass="mb-2"
              label={<div className="flex w-full max-w-[132px] truncate">{item.key}</div>}
              onCheckedChange={(checked) => {
                if (checked) {
                  domainFiltersActions.set('origin', item.key)

                  return
                }
                domainFiltersActions.remove('origin', item.key)
              }}
            />
            <p className='text-xs font-bold text-heading bg-details-focus rounded p-1'>{item.count}+</p>
          </div>
        )
      }
      return null
    })
  }]

  const filterByProjectOptions = [{
    component: domain.domainsFilters.data?.project.map((item, index) => {
      if (item.count > 0 && item.key) {
        return (
          <div className='flex justify-between items-center ' key={index}>
            <Checkbox
              id={`${index}-project`}
              checked={domainFilters.filters.projectId.includes(item.key)}
              containerClass="mb-2"
              label={<span className="flex w-full max-w-[132px] truncate">{item.name}</span>}
              onCheckedChange={(checked) => {
                if (checked) {
                  domainFiltersActions.set('projectId', item.key)

                  return
                }
                domainFiltersActions.remove('projectId', item.key)
              }}
            />
            <p className='text-xs font-bold text-heading bg-details-focus rounded p-1'>{item.count}+</p>
          </div>
        )
      }
      return null
    })
  }]

  const columns = [
    {
      column:
        <DropdownPortal
          options={filterByNameOptions}
          controller={domainFilters.filters.selectedFilters.includes('name')}
          closeFunction={() => domainFiltersActions.removeOrder('name')}
          clearButtonFunction={() => domainFiltersActions.remove('selectedFilters', 'name', true)}
          confirmButtonFunction={() => {
            domainFiltersActions.setSelected('selectedFilters', 'name')
            getDomainList()
          }}
          buttonClass='flex max-w-max gap-2'
        >
          <div className='flex cursor-pointer'>
            {t('Table.domain')}
          </div>
        </DropdownPortal>
    },
    {
      column:
        <DropdownPortal
          options={filterByStatusOptions}
          controller={domainFilters.filters.selectedFilters.includes('status')}
          closeFunction={() => domainFiltersActions.resetSingleFilter('status')}
          clearButtonFunction={() => domainFiltersActions.remove('selectedFilters', 'status', true)}
          confirmButtonFunction={() => {
            if (domainFilters.filters.status.length > 0) {
              domainFiltersActions.setSelected('selectedFilters', 'status')
            } else {
              domainFiltersActions.remove('selectedFilters', 'status')
            }
            getDomainList()
          }}
          buttonClass='flex max-w-max gap-2'
        >
          <div className='flex cursor-pointer'>
            {t('Table.status')}
          </div>
        </DropdownPortal>
    },
    {
      column:
        <DropdownPortal
          options={filterByOriginOptions}
          controller={domainFilters.filters.selectedFilters.includes('origin')}
          closeFunction={() => domainFiltersActions.resetSingleFilter('origin')}
          clearButtonFunction={() => domainFiltersActions.remove('selectedFilters', 'origin', true)}
          confirmButtonFunction={() => {
            if (domainFilters.filters.origin.length > 0) {
              domainFiltersActions.setSelected('selectedFilters', 'origin')
            } else {
              domainFiltersActions.remove('selectedFilters', 'origin')
            }
            getDomainList()
          }}
          buttonClass='justify-between gap-2'
        >
          <div className='flex cursor-pointer'>
            {t('Table.origin')}
          </div>
        </DropdownPortal>
    },
    {
      column:
        <DropdownPortal
          options={filterByProjectOptions}
          controller={domainFilters.filters.selectedFilters.includes('projectId')}
          closeFunction={() => domainFiltersActions.resetSingleFilter('projectId')}
          clearButtonFunction={() => domainFiltersActions.remove('selectedFilters', 'projectId', true)}
          confirmButtonFunction={() => {
            if (domainFilters.filters.status.length > 0) {
              domainFiltersActions.setSelected('selectedFilters', 'projectId',)
            } else {
              domainFiltersActions.remove('selectedFilters', 'projectId')
            }
            getDomainList()
          }}
          buttonClass='justify-between gap-2'
        >
          <div className='flex cursor-pointer'>
            {t('Table.projectName')}
          </div>
        </DropdownPortal>
    },
    {
      column:
        <DropdownPortal
          options={filterByCreatedAtOptions}
          controller={domainFilters.filters.selectedFilters.includes('created_at')}
          closeFunction={() => domainFiltersActions.removeOrder('created_at')}
          clearButtonFunction={() => domainFiltersActions.remove('selectedFilters', 'created_at', true)}
          confirmButtonFunction={() => {
            domainFiltersActions.setSelected('selectedFilters', 'created_at')
            getDomainList()
          }}
          buttonClass='justify-between gap-2'
        >
          <div className='flex cursor-pointer'>
            {t('Table.createdAt')}
          </div>
        </DropdownPortal>
    },
  ]

  return (
    <div>
      <TablePrimitive columns={columns} rows={rows} options={options} />

      {domain.listAll && domain.listAll.data?.length > 0 && (
        <PaginationStates
          page={domainFilters.filters.page}
          perPage={domainFilters.filters.perPage}
          onChangePage={page =>
            domainFiltersActions.setPagination('page', page)
          }
          onChangePerPage={perPage =>
            domainFiltersActions.setPagination('perPage', perPage)
          }
          limitPages={domain.listAll.meta.pages}
          limitItems={domain.listAll.meta.itens}
        />
      )}
    </div>
  )
}
