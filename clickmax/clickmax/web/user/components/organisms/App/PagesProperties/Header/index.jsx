'use client'

import { useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import { useSnapshot } from 'valtio'
import { Tabs } from '@clickmax/ui'
import { useEffect } from 'react'
import Link from 'next/link'

import { pageStore } from '@/store/ducks/page'
import { useRouter } from '@/hooks'
import { PagesApi } from '@/api'
import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('PagesProperties')
  const { projectSlug, pageSlug } = useParams()

  const { show } = useSnapshot(pageStore)

  const { isPageSeo, isPageScript } = useRouter()

  useEffect(() => {
    PagesApi.show({ projectSlug, pageSlug })
  }, [])

  return (
    <Header
      title={show.data?.name}
      navigation={<Link href={`/projects/${projectSlug}/pages`}>{t('back')}</Link>}
      tabs={
        <Tabs.TabsGroup>
          <Tabs.TabItem active={!isPageSeo && !isPageScript}>
            <Link href={`/projects/${projectSlug}/pages/${pageSlug}`}>{t('Header.data')}</Link>
          </Tabs.TabItem>
          <Tabs.TabItem active={isPageSeo}>
            <Link href={`/projects/${projectSlug}/pages/${pageSlug}/seo`}>{t('Header.seo')}</Link>
          </Tabs.TabItem>
          <Tabs.TabItem active={isPageScript}>
            <Link href={`/projects/${projectSlug}/pages/${pageSlug}/script`}>{t('Header.script')}</Link>
          </Tabs.TabItem>
        </Tabs.TabsGroup>
      }
    />
  )
}
