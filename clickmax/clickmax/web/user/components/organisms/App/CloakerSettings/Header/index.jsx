'use client'

import { useParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'
import { useEffect } from 'react'
import Link from 'next/link'

import { globalActions, globalStore } from '@/store'
import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('CloakerSetting.Campaign')

  const { projectSlug, cloakerRoute } = useParams()

  const { cloaker } = useSnapshot(globalStore)

  useEffect(() => {
    globalActions.cloaker.show({ cloakerRoute, projectSlug })
    globalActions.filter.getPages({ projectSlug })
  }, [cloakerRoute, projectSlug])

  useEffect(() => {
    return () => {
      globalActions.cloakerPages.reset()
      globalActions.cloakerSettings.reset({ resetActive: true })
      globalActions.cloakerFilters.reset()
      globalActions.cloakerOptions.reset()
      globalActions.cloaker.resetShow()
    }
  }, [])

  const cloakerData = cloaker.show.data

  return (
    <Header
      title={cloakerData?.name}
      navigation={
        <Link href={`/projects/${projectSlug}/cloakers`}>{t('back')}</Link>
      }
    />
  )
}
