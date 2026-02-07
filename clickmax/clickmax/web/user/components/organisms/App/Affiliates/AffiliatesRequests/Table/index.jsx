'use client'

import { PaginationStates, Table as TablePrimitive } from '@/components/molecules'
import { globalStore } from '@/store'
import { affiliatesActions } from '@/store/ducks/affiliates'
import { marketplaceFiltersActions } from '@/store/ducks/marketplaceFilters'
import buildPayload from '@/utils/buildPayload'
import { useTranslations } from 'next-intl'
import { useEffect } from 'react'
import { useSnapshot } from 'valtio'

export default function Table ({ rows }) {
  const t = useTranslations('AffiliatesRequests.Table')

  const { marketplace, marketplaceFilters } = useSnapshot(globalStore)

  const getSalesList = () => {
    const keys = ['column', 'order']
    marketplaceFiltersActions.setPagination('page', 1)
    affiliatesActions.listAllRequests({ ...buildPayload(keys, marketplaceFilters.filters, { page: marketplaceFilters.filters.page, perPage: marketplaceFilters.filters.perPage }) })
  }

  useEffect(() => {
    marketplaceFiltersActions.reset()
  }, [])

  useEffect(() => {
    if (marketplaceFilters.filters.refetch) {
      getSalesList()
      marketplaceFiltersActions.set('refetch', false)
    }
  }, [marketplaceFilters.filters.refetch])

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
      column: <p className='text-xs font-medium text-gray-900'>{t('requestDate')}</p>
    },
    {
      column: <p className='text-xs font-medium text-gray-900'>{t('actions')}</p>
    },
  ]

  return (
    <div>
      <TablePrimitive columns={columns} rows={rows} isImage/>

      {marketplace.listAllRequests.data && marketplace.listAllRequests.data.length > 0 && (
        <PaginationStates
          page={marketplaceFilters.filters.page}
          perPage={marketplaceFilters.filters.perPage}
          onChangePage={page =>
            marketplaceFiltersActions.setPagination('page', page)
          }
          onChangePerPage={perPage =>
            marketplaceFiltersActions.setPagination('perPage', perPage)
          }
          limitPages={marketplace.listAllRequests.meta?.pages}
          limitItems={marketplace.listAllRequests.meta?.itens}
        />
      )}
    </div>
  )
}
