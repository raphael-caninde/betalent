'use client'

import { PaginationStates, Table as TablePrimitive } from '@/components/molecules'
import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { useCallback } from 'react'
import DeleteModal from '../DeleteModal'
import DuplicateModal from '../DuplicateModal'
import { listsActions, listsStore } from '@/store/ducks/lists'

export default function Table ({ rows, options }) {
  const t = useTranslations('Lists.Body')

  const { lists } = useSnapshot(globalStore)

  const columns = [
    { column: t('Table.name') },
    { column: t('Table.leads') },
    { column: t('Table.createdAt') },
    { column: t('Table.engagement') },
  ]

  const onChangePage = useCallback(page => listsActions.setPagination({ page }), [])
  const onChangePerPage = useCallback(perPage => listsActions.setPagination({ perPage }), [])

  return (
    <div>
      <TablePrimitive columns={columns} rows={rows} options={options} isButton/>

      {lists.listAll.data?.length > 0 && (
        <PaginationStates
          page={listsStore.pagination.page}
          perPage={listsStore.pagination.perPage}
          onChangePage={onChangePage}
          onChangePerPage={onChangePerPage}
          limitPages={lists.listAll.meta.pages}
          limitItems={lists.listAll.meta.itens}
        />
      )}

      <DeleteModal />
      <DuplicateModal />
    </div>
  )
}
