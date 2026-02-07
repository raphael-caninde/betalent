'use client'

import { Drawers, Modals } from '@/constants'
import { globalStore } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { Label } from '@clickmax/ui'
import { useTranslations, useFormatter } from 'next-intl'
import { useEffect } from 'react'
import { useSnapshot } from 'valtio'
import CreateTagsDrawer from '../TagDrawer'
import { useParams } from 'next/navigation'
import { leadsActions } from '@/store/ducks/leads'
import { EditLeadDrawer } from '@/components/molecules'
import { StatusBadge } from '@/components/atoms'
import Table from '../Table'
import { cn } from '@/utils/classnames'
import DeleteModal from '../DeleteModal'
import { Chip } from '@/components/atoms/Chip'

export default function Body () {
  const t = useTranslations('LeadHistory.Body')
  const t2 = useTranslations('LeadHistory.Body.TypeTransaction')
  const t3 = useTranslations('LeadHistory.Body.Status')

  const { leadId } = useParams()

  const {
    leads: { show: leadData, showLeadActivities },
  } = useSnapshot(globalStore)

  useEffect(() => {
    if (leadId) {
      leadsActions.show(leadId)
      leadsActions.showLeadActivities(leadId)
    }
  }, [leadId])

  const formatter = useFormatter({
    format: 'dd/MM/yyyy',
  })

  const rows = showLeadActivities?.data?.map(event => [
    {
      item: <StatusBadge status={event?.category} >{t2(event?.category)}</StatusBadge>
    },
    {
      item: (<div className="min-w-[261px] max-w-[261px]">
        <p className='max-w-[260px] truncate'>{event?.category === 'tag' ? event?.meta?.tag.name : event?.meta?.transactionId || ''}</p>
      </div>),
    },
    {
      item: (<div className="min-w-[150px]">
          <p>
            {formatter.dateTime(new Date(event?.createdAt), {
              year: 'numeric',
              month: 'numeric',
              day: 'numeric',
            })}
          </p>
        </div>
      ),
    },
    {
      item: <div className="min-w-[189px] max-w-[189px]"><StatusBadge status={event?.name} >{t3(event?.name)}</StatusBadge></div>,
    },
  ])

  return (
    <div className='w-full flex gap-6'>
      <div className='cm-box max-w-[392px] flex flex-col gap-6'>
        <div className='flex justify-between items-center'>
          <p className='text-lg font-semibold text-black-base'>{t('title')}</p>
          <button type='button' onClick={() => modalActions.open({ id: Drawers.EDIT_CONTACT, info: { id: leadId } })}>
            <p className='text-[13px] font-semibold text-primary-ultra'>{t('edit')}</p>
          </button>
        </div>
        <hr />
        <div className='w-full flex flex-col gap-3'>
          <Label className='text-xs font-medium text-gray-500'>{t('name')}</Label>
          <p className='text-sm font-medium text-black-base truncate max-w-[340px]'>{leadData.data?.name ? leadData.data?.name : '-'}</p>
        </div>
        <hr />
        <div className='w-full flex flex-col gap-3'>
          <Label className='text-xs font-medium text-gray-500'>{t('email')}</Label>
          <p className='text-sm font-medium text-black-base truncate max-w-[340px]'>{leadData.data?.email ? leadData.data?.email : '-'}</p>
        </div>
        <hr />
        <div className='w-full flex flex-col gap-3'>
          <Label className='text-xs font-medium text-gray-500'>{t('cellPhone')}</Label>
          <p className='text-sm font-medium text-black-base truncate max-w-[340px]'>{leadData.data?.telephone ? leadData.data?.telephone : '-'}</p>
        </div>
        <hr />
        <div>
          <Label className='text-xs font-medium text-gray-500'>{t('birthday')}</Label>
          <p className='text-sm font-medium text-black-base truncate max-w-[340px]'>{leadData.data?.birthday
            ? formatter.dateTime(new Date(leadData.data?.birthday), {
              year: 'numeric',
              month: 'numeric',
              day: 'numeric',
            })
            : '-'}</p>
        </div>
        <hr />
        <div className='w-full flex flex-col gap-3'>
          <Label className='text-xs font-medium text-gray-500'>{t('address')}</Label>
          <p className='text-sm font-medium text-black-base truncate max-w-[340px]'>{leadData.data?.address ? leadData.data?.address : t('noAddress')}</p>
        </div>
      </div>
      <div className='w-full flex flex-col gap-6'>
        {/* Será usado futuramente */}
        {/* <div className='cm-box flex flex-col gap-6'>
          <p className='text-lg font-semibold text-black-base'>{t('sales')}</p>
          <div className='w-full flex gap-6'>
            <div className='w-full flex flex-col gap-6'>
              <div className='w-full flex flex-col gap-3'>
                <Label className='text-xs font-medium text-gray-500'>{t('purchases')}</Label>
                <p className='text-sm font-medium text-black-base'>03</p>
              </div>
              <hr />
              <div className='w-full flex flex-col gap-3'>
                <Label className='text-xs font-medium text-gray-500'>{t('ltv')}</Label>
                <p className='text-sm font-medium text-black-base'>R$ 1.876,30</p>
              </div>
            </div>
            <div className='w-full flex flex-col gap-6'>
              <div className='w-full flex flex-col gap-3'>
                <Label className='text-xs font-medium text-gray-500'>{t('ticket')}</Label>
                <p className='text-sm font-medium text-black-base'>R$ 985,30</p>
              </div>
              <hr />
              <div className='w-full flex flex-col gap-3'>
                <Label className='text-xs font-medium text-gray-500'>{t('lastPayment')}</Label>
                <p className='text-sm font-medium text-black-base'>R$ 1.000,00</p>
              </div>
            </div>
          </div>
        </div> */}
        <div className='cm-box flex flex-col gap-6'>
          <div className='w-full flex justify-between items-center'>
            <p className='text-lg font-semibold text-black-base'>{t('tags')}</p>
            <button type='button' onClick={() => modalActions.open({ id: Drawers.LEAD_TAGS })} >
              <p className='text-xs font-semibold text-primary-800 cursor-pointer'>{t('newTag')}</p>
            </button>
          </div>
          <hr />
          <div className='w-full flex flex-wrap gap-4'>
            {
              leadData.data?.tags?.map(tag => (
                <Chip
                  key={tag.id}
                  badgeColor={`#${tag.color}`}
                  onDelete={() => modalActions.open({ id: Modals.REMOVE_TAG, info: { tagId: tag.id, leadId } })}
                >
                  {tag.name}
                </Chip>
              ))
            }
          </div>
        </div>

        <div className='cm-box'>
          <p className='text-lg font-semibold text-black-base pb-6'>{t('utm')}</p>
          {leadData.data?.submissions && leadData.data?.submissions.length > 0
            ? <>
              {leadData.data?.submissions.map((utm, index) => (
                <div key={index} className='flex flex-row flex-wrap gap-x-[60px]'>
                  {Object.entries(utm).map(([key, value]) => (
                    <div
                      key={key}
                      className={cn('flex justify-between py-[14px] min-w-[45%] text-sm leading-[120%] -tracking-[0.065px] text-black-base',
                        key !== 'utmTerm' && 'border-b border-gray-300'
                      )}
                    >
                      <span>{t(key)}</span>
                      <span>{value || '-'}</span>
                    </div>
                  ))}
                </div>
              ))}
            </>
            : <div className='w-full items-center justify-center text-center p-6'>
                {t('utmNotFound')}
              </div>
          }
        </div>

        <div className='cm-box'>
          <p className='text-lg font-semibold text-black-base'>
            {t('history')}
            <span className='text-xs font-medium text-black-base ml-2 px-[6px] py-[2px] rounded-md border border-gray-200'>
              {rows?.length > 0 ? rows?.length : 0}{' '}{t('results')}
            </span>
          </p>
          {showLeadActivities.data && showLeadActivities.data.length > 0
            ? (<Table rows={rows} />)
            : (<div className='w-full items-center justify-center text-center p-6'>{t('historyNotFound')}</div>)
          }
        </div>
      </div>
      <CreateTagsDrawer />
      <EditLeadDrawer />
      <DeleteModal />
    </div>
  )
}
