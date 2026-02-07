'use client'

import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'
import Link from 'next/link'

import { globalStore } from '@/store'
import { Header } from '../..'

export default function LocalHeader () {
  const { user } = useSnapshot(globalStore)
  const t = useTranslations('Plans')

  return (
    <Header loading={user.firstLoading} title={t('titlePage')} navigation={<Link href='/profile/plans'>{t('back')}</Link>} />
  )
}
