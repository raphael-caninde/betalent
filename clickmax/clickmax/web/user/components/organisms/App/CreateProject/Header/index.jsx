'use client'

import { useTranslations } from 'next-intl'
import Link from 'next/link'

import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('ProjectCreate')

  const title = t('title')

  return (
    <Header title={title} navigation={<Link href='/projects'>{t('back')}</Link>}/>
  )
}
