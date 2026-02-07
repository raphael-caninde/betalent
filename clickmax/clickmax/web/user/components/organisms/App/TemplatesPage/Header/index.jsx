'use client'

import { useParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import Link from 'next/link'

import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('TemplatePages')
  const { projectSlug } = useParams()

  return (
    <Header
      title={t('breadcrumb')}
      navigation={
        <Link href={`/projects/${projectSlug}/pages`}>
          {t('Header.back')}
        </Link>
      }
    />
  )
}
