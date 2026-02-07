'use client'

import { useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import Link from 'next/link'

import { Header } from '../..'
import { useSnapshot } from 'valtio'
import { userStore } from '@/store/ducks/user'

export default function LocalHeader () {
  const t = useTranslations('CreateTemplatePage.Header')
  const { projectSlug } = useParams()

  const {
    profile
  } = useSnapshot(userStore)

  const title = t('breadcrumb')

  const backUrl = profile?.template ? `/projects/${projectSlug}/pages` : `/projects/${projectSlug}/pages/templates`

  return (
    <Header title={title} navigation={<Link href={backUrl}>{t('back')}</Link>}/>
  )
}
