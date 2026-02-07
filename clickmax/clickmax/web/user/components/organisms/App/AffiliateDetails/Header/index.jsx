'use client'

import Link from 'next/link'
import { Header } from '../..'
import { useTranslations } from 'next-intl'

export default function LocalHeader () {
  const t = useTranslations('AffiliateDetails.Header')

  const title = t('title')

  return (
      <Header title={title} navigation={<Link href='/affiliates/my-affiliates'>{t('back')}</Link>} />
  )
}
