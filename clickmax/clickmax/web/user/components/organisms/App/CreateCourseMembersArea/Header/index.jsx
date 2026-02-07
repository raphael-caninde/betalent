'use client'

import Link from 'next/link'
import { Header } from '../..'
import { useTranslations } from 'next-intl'

export default function LocalHeader () {
  const t = useTranslations('CreateMembersArea.Header')

  return (
    <Header
      title={t('title')}
      navigation={<Link href={'/members-area'}>{t('back')}</Link>}
    />
  )
}
