'use client'

import { useTranslations } from 'next-intl'
import Link from 'next/link'
import Card from './Card'
import ExceededModal from '../../ExceededModal'
import CheckoutCard from './CheckoutCard'
import WebhookCard from './WebhookCard'
import DomainCard from './DomainCard'
import PixelCard from './PixelCard'
import { Button, Skeleton } from '@clickmax/ui'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import { useSnapshot } from 'valtio'
import { globalActions, globalStore } from '@/store'
import { onboardingActions } from '@/store/ducks/onboarding'
import { assignCardState } from '@/utils/assignCardState'
import { countPercentualProgress } from '@/utils/countPercentualProgress'
import { Icons, Tooltip } from '@/components/atoms'
import { useCopyToClipboard } from '@/hooks'
import { useParams } from 'next/navigation'
import LoadingModal from './LoadingModal'

export default function Body () {
  const onboardingCardTranslations = useTranslations('Onboarding.Cards')

  const [cardStates, setCardStates] = useState('blocked')
  const [progressValue, setProgressValue] = useState('33%')
  const [currentStep, setCurrentStep] = useState('3')
  const items = ['register', 'project', 'checkout', 'webhook', 'domain', 'pixel', 'seller']

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  const { projectSlug } = useParams()

  const {
    onboarding: {
      show: { data, firstLoading },
      animate,
    },
  } = useSnapshot(globalStore)

  useEffect(() => {
    if (projectSlug) {
      onboardingActions.show(projectSlug)
      globalActions.project.show({ projectSlug })
    }
  }, [projectSlug])

  useEffect(() => {
    if (data?.cards) {
      setCardStates(assignCardState(data.cards, items))
      setProgressValue(countPercentualProgress(data.cards))
      setCurrentStep(Math.min(Object.values(data.cards).filter(Boolean).length - 1, 6))
    }
  }, [data])

  return (
    <div className="w-full relative">
      <LoadingModal />
      <div className="flex flex-col items-end justify-end pr-[22px]">
        <div className='w-full max-w-[356px]'>
          {firstLoading
            ? (
              <Skeleton className='w-full min-h-[52px] rounded-2xl max-w-[356px]' />
              )
            : (
              <>
                <div className='relative w-full h-2 bg-gray-100 rounded-full max-w-[356px]'>
                  <div className="absolute top-0 left-0 h-full bg-[#B3FF53] rounded-full" style={{ width: progressValue }} />
                </div>
                {data?.cards && Object.values(cardStates).every(value => value === 'concluded')
                  ? (
                    <p className='mt-6 text-base text-gray-900 font-semibold leading-[120%] -tracking-[0.08px]'>
                      {onboardingCardTranslations('Register.completedProgressBar')}
                    </p>
                    )
                  : (
                    <p className='mt-6 text-base text-gray-900 font-semibold leading-[120%] -tracking-[0.08px]'>
                      {onboardingCardTranslations('Register.progressBar')}{currentStep}{onboardingCardTranslations('Register.progressBar2')}{items.length}
                    </p>
                    )
                }
              </>
              )}
        </div>
      </div>
      {firstLoading
        ? (<>
          <Skeleton className='w-full min-h-[191px] rounded-2xl mt-[39px]' />
          <Skeleton className='w-full min-h-[452px] rounded-2xl mt-[39px]' />
        </>)
        : (
          <>
            <div className='flex flex-col w-full gap-7 mt-12'>
              <Card title={onboardingCardTranslations('Register.title')} step='1' status={cardStates?.register}>
                <Link className='text-sm leading-[120%] font-semibold text-primary-600' href='/profile'>
                  {onboardingCardTranslations('Register.link')}
                </Link>
              </Card>
              <Card title={onboardingCardTranslations('Project.title')} step='2' status={cardStates?.project} animate={animate.project} >
                <Link className='text-sm leading-[120%] font-semibold text-primary-600' href={`/projects/${projectSlug}/funnels`}>
                  {onboardingCardTranslations('Project.link')}
                </Link>
              </Card>
              <CheckoutCard step='3' status={cardStates?.checkout} />
              <WebhookCard step='4' status={cardStates?.webhook && data?.webhook ? cardStates?.webhook : 'open'} />
              <DomainCard step='5' status={cardStates?.domain} />
              <PixelCard step='6' status={cardStates?.pixel} />
              {data?.cards && Object.values(data?.cards).every(value => value) &&
                <div className='flex flex-col gap-10 bg-white min-h-[340px] px-[140px] py-12 relative overflow-hidden'>
                  <p className='max-w-[516px] z-10 font-manrope text-2xl font-semibold leading-[120%] -tracking-[0.48px] text-black-base'>{onboardingCardTranslations('LastCard.title')}</p>
                  <p className='max-w-[651px] z-10 text-base leading-[150%] text-black-base'>{onboardingCardTranslations('LastCard.subtitle')}</p>
                  <div className='flex gap-4 z-10 items-center'>
                    <Button variant='outlined' size='large' className='min-w-[294px]' asChild>
                      <Link href={`/projects/${projectSlug}/edit/dashboard`}>
                        {onboardingCardTranslations('LastCard.button')}
                      </Link>
                    </Button>
                    <div>
                      <div className='flex text-sm truncate px-6 py-3 gap-6 rounded-full justify-between items-center leading-[120%] w-[479px] bg-[#F8F9FA] text-primary-600'>
                        <p id="linkUrl" className='truncate text-ellipsis break-all max-w-[400px]'>
                          https://{data?.funnel?.url}
                        </p>
                        <Tooltip message="Copiado" side="bottom" open={openTooltip[0]}>
                          <Icons.Copy
                            width={24}
                            height={24}
                            className="stroke-primary-600 cursor-pointer"
                            onClick={() => handleTooltipCopy(`https://${data?.funnel?.url}`)}
                          />
                        </Tooltip>
                      </div>
                    </div>
                  </div>
                  <div className='absolute right-[44px] top-[32px]'>
                    <Image alt='megaphone' width={255} height={255} src='/images/megaphone-mifge2.png' />
                  </div>
                </div>
              }
            </div>
          </>
          )}
      <ExceededModal />
    </div>
  )
}
