'use client'

import { useTranslations } from 'next-intl'
import Link from 'next/link'

import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('CreateIntegration')

  return (
    <Header title={t('title')} navigation={<Link href='/integrations'>{t('back')}</Link>} />
  )
}
