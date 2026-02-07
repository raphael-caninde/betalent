'use client'

import { useParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import Link from 'next/link'

import { Header } from '../..'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'

export default function LocalHeader () {
  const t = useTranslations('TemplatePages')

  const { projectSlug } = useParams()
  const { page } = useSnapshot(globalStore)

  return (
    <Header
      title={page.showInfo.data?.name}
      navigation={
        <Link href={`/projects/${projectSlug}/pages/templates`}>
          {t('Header.back')}
        </Link>
      }
    />
  )
}
