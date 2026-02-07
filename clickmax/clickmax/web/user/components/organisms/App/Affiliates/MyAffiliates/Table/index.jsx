'use client'

import { PaginationStates, Table as TablePrimitive } from '@/components/molecules'
import { globalStore } from '@/store'
import { affiliatesActions } from '@/store/ducks/affiliates'
import { myAffiliateFiltersActions } from '@/store/ducks/myAffiliateFilters'
import { removeNullValuesInObjects } from '@/utils/removeNullValuesInObjects'
import { useTranslations } from 'next-intl'
import { useEffect } from 'react'
import { useSnapshot } from 'valtio'

export default function Table ({ rows, options }) {
  const t = useTranslations('MyAffiliates.Table')

  const { affiliates, myAffiliateFilters } = useSnapshot(globalStore)

  const getProjectAffiliations = () => {
    affiliatesActions.getProjectAffiliations(removeNullValuesInObjects(myAffiliateFilters.filters.body), myAffiliateFilters.filters.params)
  }

  useEffect(() => {
    myAffiliateFiltersActions.reset()
  }, [])

  useEffect(() => {
    if (myAffiliateFilters.filters) {
      getProjectAffiliations()
      myAffiliateFiltersActions.set('refetch', false)
    }
  }, [myAffiliateFilters.filters.params])

  const columns = [
    {
      column: <p className='text-xs font-medium text-gray-900'>{t('name')}</p>
    },
    {
      column: <p className='text-xs font-medium text-gray-900'>{t('project')}</p>
    },
    {
      column: <p className='text-xs font-medium text-gray-900'>{t('status')}</p>
    },
    {
      column: <p className='text-xs font-medium text-gray-900'>{t('solicitationDate')}</p>
    },
    {
      column: <p className='text-xs font-medium text-gray-900'>{t('total')}</p>
    },
  ]

  return (
    <div>
      <TablePrimitive columns={columns} rows={rows} options={options} isImage/>

      {affiliates.getProjectAffiliations.data?.projectAffiliations?.data && affiliates.getProjectAffiliations.data?.projectAffiliations?.data.length > 0 && (
        <PaginationStates
          page={myAffiliateFilters.filters.params.page}
          perPage={myAffiliateFilters.filters.params.perPage}
          onChangePage={page =>
            myAffiliateFiltersActions.setPagination('page', page)
          }
          onChangePerPage={perPage =>
            myAffiliateFiltersActions.setPagination('perPage', perPage)
          }
          limitPages={affiliates.getProjectAffiliations.meta.pages}
          limitItems={affiliates.getProjectAffiliations.meta.itens}
        />
      )}
    </div>
  )
}
