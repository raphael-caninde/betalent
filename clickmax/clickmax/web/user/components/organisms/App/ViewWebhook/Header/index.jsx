'use client'

import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'
import Link from 'next/link'

import { integrationStore } from '@/store/ducks/integration'
import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('ViewsWebhook.Header')

  const { show } = useSnapshot(integrationStore)

  return (
    <Header title={show.name} navigation={<Link href='/integrations'>{t('back')}</Link>} />
  )
}
