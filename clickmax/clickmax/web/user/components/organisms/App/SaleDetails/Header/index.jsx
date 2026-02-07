'use client'

import { useTranslations } from 'next-intl'
import { useEffect } from 'react'
import Link from 'next/link'

import { globalActions } from '@/store'
import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('SaleDetails.Header')

  useEffect(() => {
    globalActions.checkout.plans()
    document?.getElementById('main-container')?.classList.add('bg-gray-50')

    return () =>
      document?.getElementById('main-container')?.classList.remove('bg-gray-50')
  }, [])

  return (
    <Header title={t('invoice')} navigation={<Link href={'/sales'}>{t('back')}</Link>} />
  )
}
