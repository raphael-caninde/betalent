import { Icons, Tooltip } from '@/components/atoms'
import { Drawers } from '@/constants'
import { useCopyToClipboard } from '@/hooks'
import { globalStore } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { projectActions } from '@/store/ducks/project'
import { assignCardState } from '@/utils/assignCardState'
import { cn } from '@/utils/classnames'
import { countPercentualProgress } from '@/utils/countPercentualProgress'
import { Button } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useSnapshot } from 'valtio'

export default function CardStep () {
  const t = useTranslations('ProjectSetting.Dashboard')
  const { projectSlug } = useParams()

  const [cardStates, setCardStates] = useState('blocked')
  const [progressValue, setProgressValue] = useState(0)

  const { user: { profile }, onboarding: { show: { data } }, project } = useSnapshot(globalStore)

  delete data?.cards?.checkout

  const allCardsCompleted = data?.cards && Object.values(data?.cards).every(value => value === true)

  useEffect(() => {
    if (data?.cards) {
      const items = ['project', 'product', 'funnel', 'page', 'webhook', 'domain', 'pixel', 'seller']
      const { register, checkout, ...countCards } = data.cards

      const filteredItems = items.filter((item) => {
        if (profile?.flags?.productEnabled) {
          return true
        } else {
          return item !== 'product'
        }
      })

      setCardStates(assignCardState(data.cards, filteredItems))
      setProgressValue(countPercentualProgress(countCards).replace('%', ''))
    }
  }, [data])

  const setupDomain = async (values) => {
    const data = {
      name: project.show.data.name,
      setup: {
        ...project.show.data.setup,
        useClickmaxDomain: true
      }
    }

    await projectActions.edit(projectSlug, data)
  }

  const icon = {
    concluded: <Icons.CheckGreen width={26} height={26} className='fill-[#B3FF53] min-w-[26px]' />,
    open: <Icons.CheckGreen width={26} height={26} className='fill-[#F0F2F8] min-w-[26px]' />,
    blocked: <Icons.CheckGreen width={26} height={26} className='fill-[#F0F2F8] min-w-[26px]' stroke='#D7DDE6' />,
  }

  const steps = [
    {
      id: 'project',
      stepTitle: t('step1'),
      status: cardStates?.project,
      cardTitle: t('Steps.step1'),
      cardDescription: t('Steps.step1Description'),
      btn: <Button size="large" asChild className='min-w-[259px]'>
      <Link href='/projects/create'>
        {t('Steps.step1BTN')}
      </Link>
    </Button>
    },
    {
      id: 'product',
      stepTitle: t('step2'),
      status: cardStates?.product,
      cardTitle: t('Steps.step2'),
      cardDescription: t('Steps.step2Description'),
      btn: <Button onClick={() =>
        modalActions.open({
          id: Drawers.CREATE_PRODUCT,
        })} size="large" className='min-w-[259px]'>
      {t('Steps.step2BTN')}
    </Button>
    },
    {
      id: 'funnel',
      stepTitle: t('step3'),
      status: cardStates?.funnel,
      cardTitle: t('Steps.step3'),
      cardDescription: t('Steps.step3Description'),
      btn: <Button size="large" asChild className='min-w-[259px]'>
      <Link href={`/projects/${projectSlug}/funnels/templates`}>
        {t('Steps.step3BTN')}
      </Link>
    </Button>
    },
    {
      id: 'page',
      stepTitle: t('step4'),
      status: cardStates?.page,
      cardTitle: t('Steps.step4'),
      cardDescription: t('Steps.step4Description'),
      btn: <Button size="large" asChild className='min-w-[259px]'>
      <Link href={`/projects/${projectSlug}/pages/templates`}>
        {t('Steps.step4BTN')}
      </Link>
    </Button>
    },
    {
      id: 'webhook',
      stepTitle: t('step5'),
      status: cardStates?.webhook,
      cardTitle: t('Steps.step5'),
      cardDescription: t('Steps.step5Description'),
      btn: <Button size="large" asChild className='min-w-[259px]'>
      <Link href='/integrations/select-integration'>
        {t('Steps.step5BTN')}
      </Link>
    </Button>
    },
    {
      id: 'domain',
      stepTitle: t('step6'),
      status: cardStates?.domain,
      cardTitle: t('Steps.step6'),
      cardDescription: t('Steps.step6Description'),
      cardLink: '/domains/create',
      btn: <Button size="large" asChild className='min-w-[259px] mb-3'>
      <Link href='/domains/create'>
        {t('Steps.step6BTN')}
      </Link>
    </Button>,
      link: <p onClick={setupDomain} className='text-xs font-medium text-primary-800 cursor-pointer underline'>{t('Steps.step6Link')}</p>
    },
    {
      id: 'pixel',
      stepTitle: t('step7'),
      status: cardStates?.pixel,
      cardTitle: t('Steps.step7'),
      cardDescription: t('Steps.step7Description'),
      btn: <Button size="large" asChild className='min-w-[259px]'>
      <Link href={`/domains/${data?.domain?.id}/connections`}>
        {t('Steps.step7BTN')}
      </Link>
    </Button>
    },
    {
      id: 'seller',
      stepTitle: t('step8'),
      status: cardStates?.seller,
      cardTitle: t('Steps.step8'),
      cardDescription: t('Steps.step8Description'),
      btn: <Button size="large" asChild className='min-w-[259px]'>
        <Link href='/profile/wallet'>
          {t('Steps.step8BTN')}
        </Link>
      </Button>
    },
  ]

  const filteredSteps = steps.filter((item) => {
    if (!profile?.flags?.productEnabled) {
      return item.id !== 'product'
    } else {
      return true
    }
  })

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  return (
  <div className='w-full flex justify-between gap-5'>
    <div className='w-full flex flex-col gap-[26px] justify-between bg-white rounded-2xl pt-9 pb-12 pl-6 pr-[42px]'>
      <div className='w-full grid grid-cols-2 items-end gap-10'>
        {
          allCardsCompleted
            ? (
              <p className='text-base font-semibold text-gray-900 w-full leading-none'>{t('Steps.completeStepsTitle')}</p>
              )
            : (

              <p className='text-base font-semibold text-gray-900 w-full leading-none'>{t('stepTitle1') + progressValue + t('stepTitle2')}</p>
              )
        }
        <progress value={progressValue} max="100" className='progress-step' />
      </div>
      <div className={cn('w-full flex flex-wrap flex-col gap-y-5 gap-x-1', profile?.flags?.productEnabled ? 'max-h-[207px]' : 'max-h-[163px]')}>
        {
          filteredSteps.map((step, index) => (
            <div key={index} className='w-full max-w-[50%] flex gap-5 items-center'>
              {icon[step.status]}
              <p className={cn('text-sm font-semibold', step.status === 'blocked' ? 'text-gray-500' : 'text-black-base')}>{step.stepTitle}</p>
            </div>
          )
          )
        }
      </div>
    </div>
    {
      allCardsCompleted
        ? (
          <div className="w-full relative overflow-clip max-w-[419px] flex flex-col justify-between rounded-2xl bg-white pt-[31px] pb-7 pl-7 pr-[66px]">
            <p className='text-lg font-semibold text-primary-800 leading-5'>{t('Steps.completeStepsDescription1')}<br />{t('Steps.completeStepsDescription2')}<br />{t('Steps.completeStepsDescription3')}<br />{t('Steps.completeStepsDescription4')}</p>
            <Button
              size="large"
              className="btn min-w-[265px] bg-[#F8F9FA] !border-0 flex gap-2 p-0 z-10"
            >
              <a
                className="text-primary-800 text-left max-w-[169px] truncate"
                href={`https://${data?.funnel?.url}`}
                target="_blank"
                rel="noreferrer"
              >
                {`https://${data?.funnel?.url}`}
              </a>
              <Tooltip
                message="Copiado"
                side="bottom"
                open={openTooltip[0]}
              >
                <Icons.Copy className="stroke-primary-800 cursor-pointer" onClick={() =>
                  handleTooltipCopy(`https://${data?.funnel?.url}`)
                } />
              </Tooltip>

            </Button>
            <img src="/images/megaphone.png" alt="Megaphone" className='absolute -top-[40px] -right-[74px] min-w-[316px] min-h-[330px]' width={316} height={330} />
          </div>)
        : (
            filteredSteps.filter(steps => steps.status === 'open').map((step, index) => (
            <div key={index} className="w-full max-w-[419px] rounded-2xl pt-[23px] pb-7 px-7 bg-[#B3FF53]">
              <p className='text-lg font-semibold leading-none text-primary-800'>{t('title')}</p>
              <h3 className="text-2xl font-semibold max-w-[500px] text-primary-800 py-4">
                {step.cardTitle}
              </h3>
              <p className="text-sm font-medium text-primary-800 pb-[47px]">
                {step.cardDescription}
              </p>
              {step.btn}
              {step.link}
            </div>
            ))
          )
    }
  </div>
  )
}
