'use client'

import { useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import Link from 'next/link'

import { Header } from '../..'
import { useSnapshot } from 'valtio'
import { pageStore } from '@/store/ducks/page'
import { useEffect } from 'react'
import { globalActions } from '@/store'

export default function LocalHeader () {
  const t = useTranslations('EditTemplatePage.Header')
  const { projectSlug, pageSlug } = useParams()

  const { show } = useSnapshot(pageStore)

  useEffect(() => {
    globalActions.page.show({ projectSlug, pageSlug })
  }, [])

  return (
    <Header title={show.data?.name} navigation={<Link href={`/projects/${projectSlug}/pages`}>{t('back')}</Link>}/>
  )
}
