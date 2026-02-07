'use client'

import { useParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import Link from 'next/link'

import { Header } from '../..'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'

export default function LocalHeader () {
  const t = useTranslations('TemplateFunnels')

  const { projectSlug } = useParams()
  const { funnel: { showInfo } } = useSnapshot(globalStore)

  return (
    <Header
      title={showInfo.data?.name}
      navigation={
        <Link href={`/projects/${projectSlug}/funnels/templates`}>
          {t('Header.back')}
        </Link>
      }
    />
  )
}
