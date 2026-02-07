'use client'

import { useTranslations } from 'next-intl'

import { Header } from '../..'
import Link from 'next/link'

export default function LocalHeader () {
  const t = useTranslations('Marketplace.Header')
  return (
      <Header title={t('title')} navigation={<Link href='/marketplace'>{t('back')}</Link>}/>)
}
