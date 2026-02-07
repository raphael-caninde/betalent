'use client'

import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'
import Link from 'next/link'

import { globalStore } from '@/store'
import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('ListDetails.Header')

  const {
    lists,
  } = useSnapshot(globalStore)

  return (
    <Header
      title={lists.show.data?.name}
      articleId={116}
      navigation={<Link href='/leads/lists'>{t('back')}</Link>}
    />
  )
}
