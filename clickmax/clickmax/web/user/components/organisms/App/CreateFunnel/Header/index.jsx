'use client'

import { useParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import Link from 'next/link'

import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('CreateFunnel.Header')

  const { projectSlug } = useParams()

  const title = t('title')

  return (
    <Header title={title} navigation={<Link href={`/projects/${projectSlug}/funnels/templates`}>{t('back')}</Link>}/>
  )
}
