'use client'

import { PaginationStates, Table as TablePrimitive } from '@/components/molecules'
import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import DeleteModal from '../DeleteModal'
import DuplicateModal from '../DuplicateModal'
import { Icons } from '@/components/atoms'
import { Button } from '@clickmax/ui'
import { modalActions } from '@/store/ducks/modal'
import { Drawers } from '@/constants'
import { tagsActions, tagsStore } from '@/store/ducks/tags'
import { useCallback } from 'react'

export default function Table ({ rows, options }) {
  const t = useTranslations('Tags.Body')

  const { tags } = useSnapshot(globalStore)

  const columns = [
    { column: t('Table.name') },
    { column: <p className='min-w-[288px]'>{t('Table.color')}</p> },
    { column: t('Table.createdAt') },
  ]

  const onChangePage = useCallback(page => tagsActions.applyFilter({ page }), [])
  const onChangePerPage = useCallback(perPage => tagsActions.applyFilter({ perPage }), [])

  return (
    <div>

      {(rows && rows.length < 1)
        ? (
        <div className='flex flex-col w-full pt-[60px] px-3 pb-[160px] bg-white border-t border-gray-200 justify-center items-center text-center'>
          <div className='p-3 flex item-center justify-center border border-gray-200 rounded-xl'>
            <Icons.Tags height={24} width={24} />
          </div>
          <div className='mt-4 mb-10 gap-6 flex max-w-[292px] flex-col text-center'>
            <p className='text-black-base font-semibold text-lg leading-[120%] -tracking-[0.36px]'>{t('emptyTag')}</p>
            <p className='text-gray-500 font-medium text-sm leading-[120%] -tracking-[0.7px]'>{t('emptyTagDescription')}</p>
          </div>
          <Button
            variant='outlined'
            size='large'
            className='min-w-[289px]'
            onClick={() =>
              modalActions.open({ id: Drawers.CREATE_TAGS })
            }>
            {t('createNewTags')}
          </Button>
        </div>
          )
        : (
          <TablePrimitive columns={columns} rows={rows} options={options} />
          )
      }

      {tags.list.data?.length > 0 && (
        <PaginationStates
          page={tagsStore.filter.page}
          perPage={tagsStore.filter.perPage}
          onChangePage={onChangePage}
          onChangePerPage={onChangePerPage}
          limitPages={tags.list.meta.pages}
          limitItems={tags.list.meta.items}
        />
      )}

      <DeleteModal />
      <DuplicateModal />
    </div>
  )
}
