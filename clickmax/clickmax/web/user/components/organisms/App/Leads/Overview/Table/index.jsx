'use client'

import { useMemo, useEffect, useState } from 'react'
import { PaginationStates, RadioGroup, Table as TablePrimitive } from '@/components/molecules'
import { useTranslations } from 'next-intl'
import { Checkbox, DropdownPortal, Icons } from '@/components/atoms'
import { leadsActions } from '@/store/ducks/leads'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { leadsFiltersActions } from '@/store/ducks/leadsFilters'
import { Button } from '@clickmax/ui'
import { Drawers } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { leadsControllersActions } from '@/store/ducks/leadsControllers'

export default function Table ({ rows, options }) {
  const t = useTranslations('Leads.Body')

  const {
    leadsFilters,
    leads: { listAll, leadsByFilter },
    leadsDrawersFilters,
    leadsControllers: { selectedLeadsId, selectController },
  } = useSnapshot(globalStore)

  const [masterCheckbox, setMasterCheckbox] = useState(false)

  const getLeadsList = () => {
    const { page, perPage, selectedOrder, emptyEmail, emptyTelephone } = leadsFilters.filters
    const orderBy = Object.fromEntries(
      Object.entries(selectedOrder).filter(([_, value]) => value !== undefined)
    )

    if (leadsDrawersFilters.applyFilter) {
      leadsActions.searchLeadsByFilter({
        page,
        perPage,
        filter: leadsDrawersFilters.filters,
        ...(Object.keys(orderBy).length > 0 && { orderBy }),
        emptyEmail,
        emptyTelephone
      })
      return
    }

    leadsActions.listAll({
      page,
      perPage,
      ...(Object.keys(orderBy).length > 0 && { orderBy }),
      emptyEmail,
      emptyTelephone
    })
  }

  useEffect(() => {
    leadsFiltersActions.reset()
    leadsActions.getLeadsFilters()
  }, [])

  useEffect(() => {
    if (leadsFilters.filters.refetch) {
      getLeadsList()
      leadsFiltersActions.set('refetch', false)
    }
  }, [leadsFilters.filters.refetch])

  const nameOrderList = [
    {
      id: 'asc',
      title: t('asc'),
    },
    {
      id: 'desc',
      title: t('desc'),
    },
  ]

  const createAtOrderList = [
    {
      id: 'desc',
      title: t('descDate'),
    },
    {
      id: 'asc',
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
        value={leadsFilters.filters.selectedOrder.name}
        onChange={(order) => {
          leadsFiltersActions.setOrder('name', order)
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
        value={leadsFilters.filters.selectedOrder.createdAt}
        onChange={(order) => {
          leadsFiltersActions.setOrder('createdAt', order)
        }}
        className="w-full"
      ></RadioGroup>
    </>
  }]

  const listLeads = useMemo(() => {
    return (leadsDrawersFilters.applyFilter ? leadsByFilter : listAll) ?? { data: [] }
  }, [leadsDrawersFilters.applyFilter, leadsByFilter, listAll])

  useEffect(() => {
    setMasterCheckbox(selectController)
  }, [selectController])

  useEffect(() => {
    if (selectedLeadsId.length === 0) {
      leadsControllersActions.replace('selectController', false)
    }
  }, [selectedLeadsId])

  const columns = [
    {
      label: t('Table.leads'),
      column:
        <div>
          <Checkbox
            containerClass='gap-0'
            checked={masterCheckbox}
            onCheckedChange={() => {
              if (masterCheckbox && selectedLeadsId.length > 0) {
                leadsControllersActions.reset()
                return
              }
              if (!masterCheckbox) {
                leadsControllersActions.setAll('selectedLeadsId', listLeads.data)
              }
            }}
          />
        </div>,
      visible: true,
      ignore: true
    },
    {
      label: t('Table.leads'),
      column:
        <DropdownPortal
          options={filterByNameOptions}
          controller={leadsFilters.filters.selectedFilters.includes('name')}
          closeFunction={() => leadsFiltersActions.removeOrder('name')}
          clearButtonFunction={() => leadsFiltersActions.remove('selectedFilters', 'name', true)}
          confirmButtonFunction={() => {
            leadsFiltersActions.setSelected('selectedFilters', 'name')
            getLeadsList()
          }}
          buttonClass='flex gap-2'
        >
          <div className='flex cursor-pointer'>
            {t('Table.leads')}
          </div>
        </DropdownPortal>,
      visible: true,
      ignore: true
    },
    // {
    //   column: t('Table.link')
    // },
    {
      label: t('Table.telephone'),
      column: t('Table.telephone'),
      visible: true
    },
    {
      label: t('Table.date'),
      column:
        <DropdownPortal
          options={filterByCreatedAtOptions}
          controller={leadsFilters.filters.selectedFilters.includes('createdAt')}
          closeFunction={() => leadsFiltersActions.removeOrder('createdAt')}
          clearButtonFunction={() => leadsFiltersActions.remove('selectedFilters', 'createdAt', true)}
          confirmButtonFunction={() => {
            leadsFiltersActions.setSelected('selectedFilters', 'createdAt')
            getLeadsList()
          }}
          buttonClass='flex max-w-max gap-2'
        >
          <div className='flex cursor-pointer'>
            {t('Table.date')}
          </div>
        </DropdownPortal>,
      visible: true
    },
    {
      label: t('Table.tags'),
      column: t('Table.tags'),
      visible: true,
    },
    {
      label: t('Table.project'),
      column:
        <div className='flex cursor-pointer'>
          {t('Table.project')}
        </div>,
      visible: true
    },
  ]

  useEffect(() => {
    leadsFiltersActions.setColumns(columns.map((column, index) => ({
      id: index + 1,
      label: column.label,
      visible: column.visible,
      ignore: column.ignore
    })))
  }, [])

  const visibleColumns = useMemo(() => {
    const filteredColumns = leadsFilters.filters.columns
      .filter(columnTable => columnTable.visible)
      .map((columnTable) => {
        const columnInfo = columns.find((_column, index) => index + 1 === columnTable.id)
        return {
          id: columnTable.id,
          column: columnInfo?.column
        }
      })

    return filteredColumns.length > 1 ? filteredColumns : []
  }, [leadsFilters.filters.columns, columns])

  const visibleRows = useMemo(() => {
    const filteredRows = rows.map(row =>
      visibleColumns.map(visibleColumn =>
        row.find(rowItem => rowItem.id === visibleColumn.id)
      )
    )

    return visibleColumns.length !== 1 ? filteredRows : []
  }, [rows, visibleColumns])

  return (
    <div>
      <TablePrimitive columns={visibleColumns} rows={visibleRows} options={options} isCheckbox/>

      {(rows && rows.length < 1 && leadsDrawersFilters.applyFilter) &&
        <div className='flex flex-col w-full pt-[60px] px-3 pb-[160px] bg-white border-t border-gray-200 justify-center items-center text-center'>
          <div className='p-3 flex item-center justify-center border border-gray-200 rounded-xl'>
            <Icons.EmptySearch height={24} width={24} />
          </div>
          <div className='mt-4 mb-10 gap-6 flex max-w-[292px] flex-col text-center'>
            <p className='text-black-base font-semibold text-lg leading-[120%] -tracking-[0.36px]'>{t('emptySearch')}</p>
            <p className='text-gray-500 font-medium text-sm leading-[120%] -tracking-[0.7px]'>{t('emptySearchDescription')}</p>
          </div>
          <Button
            variant='outlined'
            size='large'
            className='min-w-[289px]'
            onClick={() =>
              modalActions.open({ id: Drawers.LEADS_FILTERS })
            }>
            {t('changeFilters')}
          </Button>
        </div>
      }

      {!!listLeads.data?.length && (
        <PaginationStates
          page={leadsFilters.filters.page}
          perPage={leadsFilters.filters.perPage}
          onChangePage={page => leadsFiltersActions.setPagination('page', page)}
          onChangePerPage={perPage => leadsFiltersActions.setPagination('perPage', perPage)}
          limitPages={listLeads.meta.pages}
          limitItems={listLeads.meta.itens}
        />
      )}
    </div>
  )
}
