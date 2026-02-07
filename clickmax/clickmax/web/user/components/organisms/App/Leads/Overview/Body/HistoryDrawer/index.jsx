'use client'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetSubtitle } from '@/components/molecules/Sheet'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { Drawers } from '@/constants'
import { useFormatter, useTranslations } from 'next-intl'
import { Icons, Label } from '@clickmax/ui'
import { useCopyToClipboard } from '@/hooks'
import { Tooltip, Icons as IconsAtoms, StatusBadge } from '@/components/atoms'
import Link from 'next/link'
import { useEffect } from 'react'
import { leadsActions } from '@/store/ducks/leads'
import { Table as TablePrimitive } from '@/components/molecules'
import { cn } from '@/utils/classnames'
import { Chip } from '@/components/atoms/Chip'

export default function HistoryDrawer () {
  const t = useTranslations('Profile.Drawers.HistoryPayment')
  const t2 = useTranslations('LeadHistory.Body.TypeTransaction')
  const t3 = useTranslations('LeadHistory.Body.Status')
  const t4 = useTranslations('LeadHistory.Body')

  const formatter = useFormatter({
    format: 'dd/MM/yyyy',
  })

  const handleClose = () => modalActions.close()

  const {
    modal: { id, info },
    leads: { show: leadData, showLeadActivities }
  } = useSnapshot(globalStore)

  useEffect(() => {
    if (info?.id) {
      leadsActions.show(info.id)
      leadsActions.showLeadActivities(info.id)
    }
  }, [info])

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  const lead = info

  const contactInfo = [
    {
      title: t('drawer.email'),
      value: lead?.email || '-'
    },
    {
      title: t('drawer.telephone'),
      value: lead?.telephone || '-'
    },
    {
      title: t('drawer.birthday'),
      value: lead?.birthday
        ? formatter.dateTime(new Date(lead?.birthday), {
          year: 'numeric',
          month: 'numeric',
          day: 'numeric',
        })
        : '-'
    }
  ]

  const columns = [
    {
      column: <div className="min-w-[100px]">{t4('transactionType')}</div>
    },
    {
      column: <div className="min-w-[261px] max-w-[261px]">{t4('transactionDescription')}</div>
    },
    {
      column: <div className="min-w-[130px]">{t4('creationDate')}</div>
    },
    {
      column: <div className="min-w-[189px] max-w-[189px]">{t4('status')}</div>
    },
  ]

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
    <Sheet
      open={id === Drawers.LEAD_DETAILS}
      onOpenChange={handleClose}
    >
      <SheetContent className='sm:max-w-[936px] bg-[#F8F9FA] p-0 focus:outline-none'>
        <SheetHeader className='bg-white px-6 py-4'>
        <div className='flex items-center justify-between'>
        <div>
        <div className='flex items-center gap-4'>
                <SheetTitle className='text-black-base text-[24px] whitespace-nowrap'>{lead?.name}</SheetTitle>
                <div className='flex gap-2 flex-wrap'>
                {lead?.tags?.map((tag, index) => (
                  <Chip key={index} badgeColor={`#${tag.color}`} size='small'>
                    {tag.name.toUpperCase()}
                  </Chip>
                ))}
                </div>
            </div>
            <div className='flex items-center gap-2'>
            <SheetSubtitle>{lead?.email}</SheetSubtitle>
            <Tooltip
            side="bottom"
            open={openTooltip[0] || undefined}
            message={openTooltip[0] ? t('drawer.tooltip.copied') : t('drawer.tooltip.copyEmail')}
            >
                <Icons.Copy width={16} height={16} color='#7A8696' className='cursor-pointer' onClick={() => handleTooltipCopy(lead?.email)} />
            </Tooltip>
            </div>
        </div>
            <Link href={`/leads/${lead?.id}/history`} className='cursor-pointer'>
                <IconsAtoms.Share3 width={24} height={24} />
            </Link>
        </div>
        </SheetHeader>
        <div className='flex flex-col gap-[10px] pt-4 px-6'>
            <div className='bg-white py-4 px-6 rounded-2xl'>
                <p className='text-[14px] font-semibold font-manrope leading-[16.8px] pb-6'>{t('drawer.title')}</p>
                <div className='flex gap-24'>
                    {contactInfo.map((info, index) => (
                        <div className='flex flex-col gap-4' key={index}>
                            <Label className='text-gray-500 text-xs font-manrope leading-[18px]'>{info.title}</Label>
                            <div className='flex items-center gap-2'>
                                <p className='text-black-base text-sm font-manrope leading-[21px]'>{info.value}</p>
                                {index === 0 && (
                                    <Tooltip
                                        side="bottom"
                                        open={openTooltip[1] || undefined}
                                        message={openTooltip[1] ? t('drawer.tooltip.copied') : t('drawer.tooltip.copyEmail')}
                                    >
                                        <Icons.Copy
                                            width={16}
                                            height={16}
                                            color='#7A8696'
                                            className='cursor-pointer'
                                            onClick={() => handleTooltipCopy(info.value, 1)}
                                        />
                                    </Tooltip>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <div className='w-full h-full bg-white p-6 flex flex-col gap-6 rounded-2xl'>
              <p className='text-lg font-semibold text-black-base'>{t4('utm')}</p>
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
                          <span>{t4(key)}</span>
                          <span>{value || '-'}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </>
                : <div className='w-full items-center justify-center text-center p-6'>
                    {t4('utmNotFound')}
                  </div>
              }
            </div>
            {/* Futuro vendas */}
            {/* <div className='w-full h-full bg-white p-6 flex flex-col gap-6 rounded-2xl'>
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
              <div className='w-full h-full bg-white p-6 flex flex-col gap-6 rounded-2xl'>
                <p className='text-lg font-semibold text-black-base'>{t4('history')}
                  <span className='text-xs font-medium text-black-base ml-2 px-[6px] py-[2px] rounded-md border border-gray-200'>
                    {rows?.length > 0 ? rows?.length : 0}{' '}{t4('results')}
                  </span>
                </p>
                {showLeadActivities.data && showLeadActivities.data.length > 0
                  ? (<TablePrimitive columns={columns} rows={rows} />)
                  : (<div className='w-full items-center justify-center text-center p-6'>{t4('historyNotFound')}</div>)
                }
              </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
