'use client'

import { useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import { useEffect } from 'react'
import Link from 'next/link'

import { globalActions } from '@/store'
import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('CreateCloaker.Header')
  const { projectSlug } = useParams()

  const title = t('title')

  const pages = [
    { name: t('breadcrumb'), href: `/projects/${projectSlug}/cloakers` },
    {
      name: t('create'),
      href: `/projects/${projectSlug}/cloakers/create`,
      current: true,
    },
  ]

  useEffect(() => {
    globalActions.createCloaker.reset()
    globalActions.cloakerSteps.reset()
    globalActions.cloakerFilters.reset()
  }, [])

  return (
    <Header title={title} pages={pages} navigation={<Link href={`/projects/${projectSlug}/cloakers`}>Voltar</Link>}/>
  )
}
