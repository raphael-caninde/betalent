'use client'

import { PaginationStates, Table as TablePrimitive } from '@/components/molecules'
import { useTranslations } from 'next-intl'
import { Button, Icons } from '@clickmax/ui'
import { useEffect, useState } from 'react'
import { globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import { emailMessageActions } from '@/store/ducks/emailMessage'
import Link from 'next/link'
import { useParams } from 'next/navigation'

export default function Table ({ rows, options }) {
  const t = useTranslations('ConfigEmail.Body')

  const { projectSlug } = useParams()

  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)

  const { emailMessage } = useSnapshot(globalStore)

  useEffect(() => {
    emailMessageActions.listAllSenderSignatures({ page, perPage })
  }, [page, perPage, emailMessage.refetch])

  const columns = [
    {
      column: t('Table.email')
    },
    {
      column: <p className='min-w-[288px]'>{t('Table.name')}</p>
    },
    {
      column: t('Table.status')
    },
    // {
    //   column: <p className='min-w-[315px]'>{t('Table.actions')}</p>
    // },
  ]

  return (
    <div>
      <TablePrimitive columns={columns} rows={rows} options={options} />
      {emailMessage.listAllSenderSignatures && emailMessage.listAllSenderSignatures.data?.length > 0 && (
        <PaginationStates
          page={page}
          perPage={perPage}
          onChangePage={page =>
            setPage(page)
          }
          onChangePerPage={perPage =>
            setPerPage(perPage)
          }
          limitPages={emailMessage.listAllSenderSignatures.meta.pages}
          limitItems={emailMessage.listAllSenderSignatures.meta.items}
          />
      )}

      {(rows && rows.length < 1) &&
        <div className='flex flex-col w-full pt-[60px] px-3 pb-[160px] bg-white border-t border-gray-200 justify-center items-center text-center'>
          <div className='p-3 flex item-center justify-center border border-gray-200 rounded-xl'>
            <Icons.Domains height={24} width={24} className='h-6 min-h-[24px] w-6 min-w-[24px]' />
          </div>
          <div className='mt-4 mb-10 gap-6 flex max-w-[292px] flex-col text-center'>
            <p className='text-black-base font-semibold text-lg leading-[120%] -tracking-[0.36px]'>{t('emptyTitle')}</p>
            <p className='text-gray-500 font-medium text-sm leading-[120%] -tracking-[0.7px]'>{t('emptyDescription')}</p>
          </div>
          <Button
            asChild
            variant='outlined'
            className='min-w-[289px]'>
              <Link href={`/projects/${projectSlug}/automations/messages/email/settings/register`}>
                {t('addNewEmail')}
              </Link>
          </Button>
        </div>
      }
    </div>
  )
}
