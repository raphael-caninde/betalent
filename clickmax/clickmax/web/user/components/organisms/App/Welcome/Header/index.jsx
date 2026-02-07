'use client'

import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'

import { globalStore } from '@/store'
import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('Welcome.Header')

  const title = t('title')
  const subtitle = t('subtitle')

  const {
    user
  } = useSnapshot(globalStore)

  return (
    <Header
      loading={user.firstLoading}
      title={
        title +
        (user?.profile
          ? ` ${user.profile.firstName} ${user.profile.lastName}`
          : '')
      }
      subtitle={subtitle}
    />
  )
}
