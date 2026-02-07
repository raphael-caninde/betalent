'use client'

import { useTranslations } from 'next-intl'
import Link from 'next/link'

import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('CreateDomain')

  const title = t('title')

  return (
    <Header title={title} navigation={<Link href='/domains'>{t('back')}</Link>} />
  )
}
