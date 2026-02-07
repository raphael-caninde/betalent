'use client'

import { Table as TablePrimitive } from '@/components/molecules'
import { useTranslations } from 'next-intl'

export default function Table ({ rows }) {
  const t = useTranslations('LeadHistory.Body')

  const columns = [
    {
      column: <div className="min-w-[100px]">{t('transactionType')}</div>
    },
    {
      column: <div className="min-w-[261px] max-w-[261px]">{t('transactionDescription')}</div>
    },
    {
      column: <div className="min-w-[189px] max-w-[189px]">{t('creationDate')}</div>
    },
    {
      column: <div>{t('status')}</div>
    },
  ]

  return (
    <div>
      <TablePrimitive columns={columns} rows={rows} />
    </div>
  )
}
