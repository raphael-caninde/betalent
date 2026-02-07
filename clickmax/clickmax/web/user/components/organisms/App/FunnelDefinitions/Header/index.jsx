'use client'

import { useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import { useSnapshot } from 'valtio'
import { useEffect } from 'react'
import Link from 'next/link'

import { funnelActions, funnelStore } from '@/store/ducks/funnel'
import { globalActions } from '@/store'
import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('FunnelDefinitions')
  const { projectSlug, funnelPath } = useParams()

  const { show, refetch } = useSnapshot(funnelStore)

  useEffect(() => {
    funnelActions.show({
      projectSlug,
      funnelPath,
    })
  }, [projectSlug, funnelPath, refetch])

  useEffect(() => {
    return () => {
      globalActions.funnel.resetShow()
    }
  }, [])

  const pages = [
    { name: t('breadcrumb'), href: `/projects/${projectSlug}/funnels` },
    {
      name: `${show.data?.name}`,
      href: `/projects/${projectSlug}/funnels/${funnelPath}`,
      current: true,
    },
  ]

  return (
    <Header title={t('title')} pages={pages} navigation={<Link href={`/projects/${projectSlug}/funnels`}>{t('back')}</Link>}/>
  )
}
