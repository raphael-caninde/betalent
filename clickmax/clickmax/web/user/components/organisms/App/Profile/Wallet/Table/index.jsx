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
  const t = useTranslations('Profile.Wallet.Table')

  const { salesFilters, sales: { listSellerWithdraws } } = useSnapshot(globalStore)

  const getSalesList = () => {
    const keys = ['column', 'order']
    salesFiltersActions.setPagination('page', 1)

    salesActions.listSellerWithdraws({ ...buildPayload(keys, salesFilters.filters, { page: salesFilters.filters.page, perPage: salesFilters.filters.perPage }) })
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
      column: <p className='text-sm font-medium text-gray-900'>{t('requestDate')}</p>
    },
    {
      column: <p className='w-full text-sm font-medium text-gray-900'>{t('transferDate')}</p>
    },
    {
      column: <p className='text-sm font-medium text-gray-900'>{t('invoice')}</p>
    },
    {
      column: <p className='text-sm font-medium text-gray-900'>{t('type')}</p>
    },
    {
      column: <p className='text-sm font-medium text-gray-900'>{t('price')}</p>
    },
  ]

  return (
    <div className='w-full flex flex-col'>
      <TablePrimitive columns={columns} rows={rows} options={options} isImage/>

      {listSellerWithdraws.data && listSellerWithdraws.data?.length > 0 && (
        <PaginationStates
          page={salesFilters.filters?.page}
          perPage={salesFilters.filters?.perPage}
          onChangePage={page =>
            salesFiltersActions.setPagination('page', page)
          }
          onChangePerPage={perPage =>
            salesFiltersActions.setPagination('perPage', perPage)
          }
          limitPages={listSellerWithdraws.meta?.pages}
          limitItems={listSellerWithdraws.meta?.itens}
        />
      )}
    </div>
  )
}
