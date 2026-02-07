'use client'

import { PaginationStates, Table as TablePrimitive } from '@/components/molecules'
import { globalStore } from '@/store'
import { salesActions } from '@/store/ducks/sales'
import { salesFiltersActions } from '@/store/ducks/salesFilters'
import buildPayload from '@/utils/buildPayload'
import { useTranslations } from 'next-intl'
import { useEffect } from 'react'
import { useSnapshot } from 'valtio'

export default function Table ({ rows, options }) {
  const t = useTranslations('MyAffiliates.Table')

  const { salesFilters, sales: { showListDashboard } } = useSnapshot(globalStore)

  const getSalesList = () => {
    const keys = ['column', 'order']
    salesFiltersActions.setPagination('page', 1)

    salesActions.getDashboardList({ range: '30Days', ...buildPayload(keys, salesFilters.filters, { page: salesFilters.filters.page, perPage: salesFilters.filters.perPage }) })
  }

  useEffect(() => {
    salesFiltersActions.reset()
  }, [])

  useEffect(() => {
    if (salesFilters.filters.refetch) {
      getSalesList()
      salesFiltersActions.set('refetch', false)
    }
  }, [salesFilters.filters.refetch])

  const columns = [
    {
      column: <p className='text-xs font-medium text-gray-900'>{t('name')}</p>
    },
    {
      column: <p className='text-xs font-medium text-gray-900'>{t('product')}</p>
    },
    {
      column: <p className='text-xs font-medium text-gray-900'>{t('percentage')}</p>
    },
    {
      column: <p className='text-xs font-medium text-gray-900'>{t('status')}</p>
    },
    {
      column: <p className='text-xs font-medium text-gray-900'>{t('total')}</p>
    },
    // {
    //   column: <p className='text-xs font-medium text-gray-900'>{t('url')}</p>
    // },
  ]

  return (
    <div>
      <TablePrimitive columns={columns} rows={rows} options={options} isImage/>

      {showListDashboard.data && showListDashboard.data.length > 0 && (
        <PaginationStates
          page={salesFilters.filters.page}
          perPage={salesFilters.filters.perPage}
          onChangePage={page =>
            salesFiltersActions.setPagination('page', page)
          }
          onChangePerPage={perPage =>
            salesFiltersActions.setPagination('perPage', perPage)
          }
          limitPages={showListDashboard.meta.pages}
          limitItems={showListDashboard.meta.itens}
        />
      )}
    </div>
  )
}
