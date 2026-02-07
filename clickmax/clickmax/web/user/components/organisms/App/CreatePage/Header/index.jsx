'use client'

import { useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import Link from 'next/link'

import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('CreatePage')
  const { projectSlug } = useParams()

  const title = t('breadcrumb')

  return (
    <Header title={title} navigation={<Link href={`/projects/${projectSlug}/pages/templates`}>{t('back')}</Link>}/>
  )
}
