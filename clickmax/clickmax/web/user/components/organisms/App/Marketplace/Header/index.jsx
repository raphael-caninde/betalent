'use client'

import { useTranslations } from 'next-intl'

import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('Marketplace.Header')
  return (
      <Header title={t('title')} description={t('description')} />)
}
