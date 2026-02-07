'use client'

import { Modal, PaginationStates } from '@/components/molecules'
import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { Typography } from '@/components/atoms'
import Table from './Table'
import { useEffect, useState } from 'react'
import { globalActions, globalStore } from '@/store'
import { useFormatter, useNow, useTranslations } from 'next-intl'
import { customSort } from '@/utils/customSort'
import { cloneDeep } from 'lodash'
import NotFound from './NotFound'
import { Badge } from '@clickmax/ui'

export default function HitList () {
  const t = useTranslations('Cloakers.List')

  const { modal: { id, info }, cloaker: { traffics, ordersTraffics } } = useSnapshot(globalStore)

  const now = useNow()
  const formatter = useFormatter({
    format: 'dd/MM/yyyy H-m-s',
  })
  const handleClose = () => globalActions.modal.close()

  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)

  useEffect(() => {
    if (info?.projectSlug && info?.cloakerRoute) {
      globalActions.cloaker.traffics({
        projectSlug: info.projectSlug,
        cloakerRoute: info.cloakerRoute,
        page,
        perPage
      })
    }
  }, [info, page, perPage])

  const hadlePagination = (page, perPage) => {
    setPage(page)
    setPerPage(perPage)
  }

  const rows = cloneDeep(traffics?.data)
    ?.sort((a, b) => customSort(a, b, ordersTraffics))
    .map(cloaker =>
      [
        {
          item: (
           <div className='w-full whitespace-normal break-words'>
             <p className='text-text-darker text-sm font-medium'>{formatter.dateTime(new Date(cloaker.createdAt), {
               year: 'numeric',
               month: 'numeric',
               day: 'numeric',
             })}</p>
             <p className='text-text-lighter text-sm font-medium'>{formatter.relativeTime(new Date(cloaker.createdAt), now)}</p>
           </div>
          ),
        },
        {
          item: cloaker.status === 'allowed'
            ? (
             <Badge colorScheme="green">{t('unlocked')}</Badge>
              )
            : (
             <Badge colorScheme="red">{t('locked')}</Badge>
              ),
        },
        {
          item: (
           <div className='w-[200px] whitespace-normal break-words'>
             <p className='text-text-lighter text-sm font-medium'>{cloaker.reason}</p>
           </div>
          )
        },
        {
          item: cloaker.country,
        },
        {
          item: (
           <div className='w-[230px] whitespace-normal break-words'>
             <p className='text-text-lighter text-xs font-medium'>{cloaker.userAgent}</p>
           </div>
          )
        },
      ]

    )

  return (
    <Modal open={id === Modals.HITLIST_CLOAKER} onOpenChange={handleClose}>
      <Modal.Body className="sm:max-w-[1300px]">
        <Modal.Close onClick={handleClose} />
        <Modal.Title>{t('title')}</Modal.Title>
        {
          rows && rows.length > 0
            ? (
            <>
              <div className='py-6'>
                <Table rows={rows} />
              </div>
              <Typography.Body size='sm' className="text-text-lighter font-bold">Total de acessos: {traffics.meta.itens}</Typography.Body>
              <PaginationStates onChange={hadlePagination} limitPages={traffics.meta.pages} limitItems={traffics.meta.itens} />

            </>
              )
            : (
            <NotFound/>
              )
        }
      </Modal.Body>
    </Modal>
  )
}
