'use client'

import { useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import Link from 'next/link'

import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('ConfigEmail.CreateEmail')
  const { projectSlug } = useParams()

  return (
    <Header
      title={t('title')}
      navigation={<Link href={`/projects/${projectSlug}/automations/messages/email/settings`}>{t('back')}</Link>}
    />
  )
}
