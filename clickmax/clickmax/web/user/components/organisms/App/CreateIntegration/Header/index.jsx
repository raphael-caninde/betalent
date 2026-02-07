'use client'

import { useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { webhookPlatformsOutgoings, webhookPlatforms } from '@clickmax/config'

import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('CreateIntegration')
  const query = useSearchParams()
  const typeIntegration = query.get('type')
  const typeIntegrationFormatted = webhookPlatformsOutgoings[`${typeIntegration}`] || webhookPlatforms[`${typeIntegration}`]

  const formattedTitle = `${t('title')} ${typeIntegrationFormatted || ''}`.trim()

  return (
    <Header
      title={<span className='capitalize'>{formattedTitle}</span>}
      navigation={<Link href='/integrations/select-integration'>{t('back')}</Link>}
    />
  )
}
