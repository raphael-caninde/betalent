'use client'
import { Icons } from '@/components/atoms'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/molecules/Sheet'
import { Drawers, Modals } from '@/constants'
import { globalStore } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { Button } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'

export default function UTMDetailsDrawer () {
  const {
    modal: { id },
    leads: { showUtmMetricsByListId },

  } = useSnapshot(globalStore)

  const t = useTranslations('Leads.Analytics.UtmDrawer')

  const utmDetails = showUtmMetricsByListId?.data?.utms?.map(item => ({ label: item.value, value: Math.round(item.rate * 100), color: item.color }))

  const handleClose = () => {
    modalActions.close()
  }

  return (
    <Sheet open={id === Drawers.UTM_DETAILS} onOpenChange={handleClose}>
      <SheetContent className='flex flex-col h-full'>
        <SheetHeader className='flex flex-col gap-2'>
          <SheetTitle>{t('title')}</SheetTitle>
          <SheetDescription className='text-sm'>{t('subtitle')}</SheetDescription>
        </SheetHeader>
        <div className='flex flex-col gap-4 mt-10'>
            {utmDetails?.map((item, index) => (
                <div key={index} className='flex items-center gap-4'>
                <p className='text-xs text-[#7A8696] min-w-[94px]'>{item.label}</p>
                <div className='w-full flex items-center gap-1'>
                    <div
                    className='h-[8px] rounded-full max-w-[258px] w-full'
                    style={{ width: `${Math.max(item.value, 6)}%`, backgroundColor: item.color }}
                    />
                    <p className='text-xs text-black-base'>{item.value}%</p>
                </div>
                </div>
            ))}
        </div>
        <div className='flex flex-col justify-center mt-auto gap-8 items-center'>
          <Button
          variant='solid'
          className='max-w-[286px]'
          onClick={handleClose}
          >
            {t('back')}
          </Button>

          <button
          onClick={() => modalActions.open({ id: Modals.HELP_UTM })}
          className='border border-[#B7C2D2] text-black-base text-[13px] font-semibold max-w-[242px] h-[41px] rounded-full px-5 flex items-center gap-2'>
          <Icons.HelpCircle className="stroke-primary-900" />
          {t('help')}
          </button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
