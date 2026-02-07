'use client'

import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'

import { Button } from '@/components/atoms'
import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('ConfigWhatsApp.Header')
  const router = useRouter()

  return (
    <Header
      title={t('title')}
      navigation={<Button className="p-0" onClick={() => router.back()}>{t('back')}</Button>}
    />
  )
}
