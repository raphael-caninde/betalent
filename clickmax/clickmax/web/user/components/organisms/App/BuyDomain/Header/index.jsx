'use client'

import { useTranslations } from 'next-intl'
import Link from 'next/link'

import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('BuyDomain')

  const title = t('title')

  const pages = [
    { name: t('breadcrumb'), href: '/domains' },
    {
      name: t('page'),
      href: '/domains/buy',
      current: true,
    },
  ]

  return (
    <Header
      title={title}
      pages={pages}
      navigation={<Link href={'/domains'}>{t('back')}</Link>}
    />
  )
}
