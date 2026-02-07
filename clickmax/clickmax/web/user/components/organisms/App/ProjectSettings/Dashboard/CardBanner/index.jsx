import { Icons, Tooltip } from '@/components/atoms'
import { useCopyToClipboard } from '@/hooks'
import { globalStore } from '@/store'
import { cn } from '@/utils/classnames'
import { countPercentualProgress } from '@/utils/countPercentualProgress'
import { Button, Skeleton } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useSnapshot } from 'valtio'

export default function CardBanner () {
  const t = useTranslations('ProjectSetting.Dashboard')
  const { projectSlug } = useParams()
  const [progressValue, setProgressValue] = useState(100)

  const { onboarding: { show: { data, firstLoading } } } = useSnapshot(globalStore)

  const allCardsCompleted = data?.cards && Object.values(data?.cards).every(value => value === true)

  useEffect(() => {
    if (data?.cards) {
      const { register, page, ...cardsMifge } = data.cards
      setProgressValue(countPercentualProgress(cardsMifge).replace('%', ''))
    }
  }, [data])

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  return (
    <>
      {firstLoading
        ? (
          <>
            <Skeleton className='w-full min-h-[292px] rounded-2xl' />
          </>
          )
        : (
          <>
            {allCardsCompleted
              ? (

                <div className={cn('relative w-full flex justify-between bg-white pt-[48px] pb-[51px] px-[40px] overflow-clip  rounded-2xl')}>
                  <a href={`/projects/${projectSlug}/onboarding`} className='absolute right-[30px] top-[30px] z-10'>
                    <Icons.Settings className="stroke-primary-800 cursor-pointer" />
                  </a>
                  <div className={cn('w-full max-w-[744px] flex flex-col gap-[45px]')}>
                    <p className='text-2xl font-semibold text-black-base leading-7'>{t('mifgeTitle')}</p>
                    <p className='text-base font-medium text-black-base leading-6'>{t('mifgeDescription')}</p>
                    <div className='w-full flex justify-between'>
                      <a href={`/projects/${projectSlug}/funnels`} className='max-w-max'>
                        <Button className="btn-outlined min-w-[249px]">{t('mifgeBtn')}</Button>
                      </a>
                      <button className='w-full max-w-[479px] flex justify-center gap-6 items-center py-3 bg-[#F8F9FA] rounded-full'>
                        <p className='text-primary-500 text-sm font-medium'>{`https://${data?.funnel?.url}`}</p>
                        <Tooltip
                          message="Copiado"
                          side="bottom"
                          open={openTooltip[0]}
                        >
                          <Icons.Copy className="stroke-primary-800 cursor-pointer" onClick={() =>
                            handleTooltipCopy(`https://${data?.funnel?.url}`)
                          } />
                        </Tooltip>
                      </button>
                    </div>
                  </div>
                  <img src="/images/megaphone-mifge.png" alt="Template" width={427} height={340} className='absolute top-0 right-0' />
                </div>
                )
              : (
                <div className={cn('w-full flex justify-between pt-[37px] pl-[47px] pr-[60px] bg-[#B3FF53] rounded-2xl')}>
                  <div className={cn('w-full max-w-[559px] flex flex-col gap-[89px] pb-[35px]')}>
                    <p className='text-2xl font-semibold leading-[28px] text-primary-800'>{t('pendingTitle')}</p>
                    <a href={`/projects/${projectSlug}/onboarding`} className='max-w-max'>
                      <Button className="min-w-[259px]">{t('pendingBtn')}</Button>
                    </a>
                  </div>
                  <div className='w-full max-w-[378px] rounded-[20px]'>
                    <div className='h-[153px] flex justify-center relative bg-[#CABEE3] overflow-clip rounded-t-3xl'>
                      <img src="/images/project/template.png" alt="Template" width={291} height={283} className='absolute rounded-t-[20px] top-5' />
                    </div>
                    <div className='w-full flex justify-center items-center bg-white pt-[33px] pb-[25px]'>
                      <div className='flex flex-col gap-4'>
                        <progress value={progressValue} max="100" className='progress-step' />
                        <p className='text-sm font-medium text-gray-900' >{t('pendingPercent1') + (100 - progressValue) + t('pendingPercent2')}</p>
                      </div>
                    </div>
                  </div>
                </div>
                )}
          </>
          )}
    </>

  )
}
