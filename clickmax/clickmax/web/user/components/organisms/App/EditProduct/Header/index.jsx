'use client'

import { useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import { useSnapshot } from 'valtio'
import Link from 'next/link'

import { globalStore } from '@/store'
import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('EditProduct')

  const { projectSlug } = useParams()
  const { product: { showOffer: { data } } } = useSnapshot(globalStore)

  return (
    <Header
      title={data?.name}
      navigation={<Link href={`/projects/${projectSlug}/edit/dashboard`}>{t('back')}</Link>}
    />
  )
}
