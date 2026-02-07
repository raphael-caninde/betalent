'use client'

import { useParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import Link from 'next/link'

import { Header } from '../..'

export default function LocalHeader () {
  const { projectSlug } = useParams()
  const t = useTranslations('TemplatePages.Header')

  const title = t('title')

  return (
    <Header title={title} navigation={<Link href={`/projects/${projectSlug}/funnels`}>{t('back')}</Link>}/>
  )
}
