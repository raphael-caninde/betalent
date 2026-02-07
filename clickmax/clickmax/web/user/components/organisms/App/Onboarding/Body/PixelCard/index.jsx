import Link from 'next/link'
import Card from '../Card'
import { useTranslations } from 'next-intl'
import { Button, TextArea } from '@clickmax/ui'
import { useParams } from 'next/navigation'
import { useErrors } from '@/hooks'
import { useSnapshot } from 'valtio'
import { globalActions, globalStore } from '@/store'
import { useForm } from 'react-hook-form'
import { projectActions } from '@/store/ducks/project'
import { onboardingActions } from '@/store/ducks/onboarding'
import { useEffect, useState } from 'react'

export default function PixelCard ({ step, status }) {
  const onboardingCardTranslations = useTranslations('Onboarding.Cards')
  const title = status === 'open' ? onboardingCardTranslations('Pixel.openTitle') : onboardingCardTranslations('Pixel.title')

  const errorMessages = useTranslations('Error')
  const { projectSlug } = useParams()

  const [domainId, setDomainId] = useState()

  const { getMessage } = useErrors(errorMessages)

  const {
    onboarding: {
      show: { data },
      animate,
    },
    domain
  } = useSnapshot(globalStore)

  const {
    handleSubmit,
    setValue,
  } = useForm({
    mode: 'all',
  })

  useEffect(() => {
    if (data?.domain) {
      setDomainId(data.domain.id)
    }
  }, [data])

  useEffect(() => {
    if (domainId) {
      globalActions.domain.show({ domainId })
    }
  }, [status])

  const onSubmit = handleSubmit(async (data) => {
    const options = { ...domain.show.data?.options, ...data }

    const { error } = await globalActions.domain.edit({ domainId, options, projectId: domain.show.data?.projectId, pageId: domain.show.data?.pageId })

    if (error) {
      globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })

      return
    }

    onboardingActions.show(projectSlug)
    projectActions.show({ projectSlug })
    onboardingActions.setAnimation('pixel')
  })

  return (
    <Card title={title} status={status} step={step} animate={animate.pixel}>
      {status === 'open'
        ? (
        <>
          <Link className='text-sm leading-[120%] text-primary-600' href='/profile'>
            {onboardingCardTranslations('Pixel.link')}
          </Link>
          <form onSubmit={onSubmit} className='flex flex-col gap-6 mt-[52px]'>
            <TextArea
              className='max-w-[536px] bg-white'
              maxLength={500}
              size='medium'
              placeholder={onboardingCardTranslations('Pixel.placeholder')}
              onValueChange={(value) => {
                setValue('metaFacebook', value)
              }}
            />
            <Button type="submit" size='large' className='min-w-[380px]'>
              {onboardingCardTranslations('Pixel.button')}
            </Button>
          </form>
        </>
          )
        : (
          <div className='flex gap-3 items-center'>
            <Link className='text-sm leading-[120%] font-semibold text-primary-600' href='/dashboard'>
              {onboardingCardTranslations('Pixel.link')}
            </Link>
            <div className='w-px h-[12px] bg-primary-600'/>
            <Link className='text-sm leading-[120%] font-semibold text-primary-600' href={`/domains/${data?.domain?.id}/connections`} >
              {onboardingCardTranslations('Pixel.link2')}
            </Link>
          </div>
          )}
    </Card>
  )
}
