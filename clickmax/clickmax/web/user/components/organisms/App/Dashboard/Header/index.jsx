'use client'

import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'
import { useEffect } from 'react'

import { globalActions, globalStore } from '@/store'
import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('Dashboard.Header')

  const title = t('title')

  const {
    user
  } = useSnapshot(globalStore)

  useEffect(() => {
    globalActions.checkout.plans()
    document?.getElementById('main-container')?.classList.add('bg-gray-50')

    return () =>
      document?.getElementById('main-container')?.classList.remove('bg-gray-50')
  }, [])

  return (
    <Header
      loading={user.firstLoading}
      title={
        title +
        (user?.profile
          ? ` ${user.profile.firstName} ${user.profile.lastName}`
          : '')
      }
    />
  )
}
