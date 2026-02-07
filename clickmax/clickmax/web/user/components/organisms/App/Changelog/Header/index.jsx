'use client'

import { useTranslations } from 'next-intl'
import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('Changelog')

  return (
    <Header title={t('changelog')} />
  )
}
