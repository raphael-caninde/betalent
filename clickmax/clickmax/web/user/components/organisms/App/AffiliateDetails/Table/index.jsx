'use client'

import { PaginationStates, Table as TablePrimitive } from '@/components/molecules'
import { globalStore } from '@/store'
import { affiliateFiltersActions } from '@/store/ducks/affiliateFilters'
import { affiliatesActions } from '@/store/ducks/affiliates'
import buildPayload from '@/utils/buildPayload'
import { useTranslations } from 'next-intl'
import { useEffect } from 'react'
import { useSnapshot } from 'valtio'

export default function Table ({ rows }) {
  const t = useTranslations('AffiliateDetails.Table')

  const { affiliates: { getAffiliateSalesHistory: { data } }, affiliateFilters } = useSnapshot(globalStore)

  const getAffiliateSalesHistory = () => {
    const keys = ['column', 'order']
    affiliateFiltersActions.setPagination('page', 1)

    affiliatesActions.getAffiliateSalesHistory({ ...buildPayload(keys, affiliateFilters.filters, { page: affiliateFilters.filters.page, perPage: affiliateFilters.filters.perPage }) })
  }

  useEffect(() => {
    affiliateFiltersActions.reset()
  }, [])

  useEffect(() => {
    if (affiliateFilters.filters.refetch) {
      getAffiliateSalesHistory()
      affiliateFiltersActions.set('refetch', false)
    }
  }, [affiliateFilters.filters.refetch])

  const columns = [
    {
      column: <p className='text-xs font-medium text-gray-900'>{t('date')}</p>
    },
    {
      column: <p className='text-xs font-medium text-gray-900'>{t('client')}</p>
    },
    {
      column: <p className='text-xs font-medium text-gray-900'>{t('invoice')}</p>
    },
    {
      column: <p className='text-xs font-medium text-gray-900'>{t('product')}</p>
    },
    {
      column: <p className='text-xs font-medium text-gray-900'>{t('utm')}</p>
    },
    {
      column: <p className='text-xs font-medium text-gray-900'>{t('value')}</p>
    },
    {
      column: <p className='text-xs font-medium text-gray-900'>{t('liquid')}</p>
    },
  ]

  return (
    <div>
      <TablePrimitive columns={columns} rows={rows} isImage/>

      {data?.transactions?.data && data?.transactions?.data.length > 0 && (
        <PaginationStates
          page={affiliateFilters.filters.page}
          perPage={affiliateFilters.filters.perPage}
          onChangePage={page =>
            affiliateFiltersActions.setPagination('page', page)
          }
          onChangePerPage={perPage =>
            affiliateFiltersActions.setPagination('perPage', perPage)
          }
          limitPages={data?.transactions?.meta.countPages}
          limitItems={data?.transactions?.meta.countItens}
        />
      )}
    </div>
  )
}
