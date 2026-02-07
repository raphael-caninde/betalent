'use client'

import { useTranslations } from 'next-intl'
import { Tabs } from '@clickmax/ui'
import Link from 'next/link'

import { Header } from '../..'

export default function LocalHeader ({ title }) {
  const t = useTranslations('LeadHistory.Header')

  return (
    <Header
      title={title}
      navigation={<Link href='/leads'>{t('back')}</Link>}
      tabs={
        <Tabs.TabsGroup>
          <Tabs.TabItem active>
            <Link href={'/leads'}>{t('tabs')}</Link>
          </Tabs.TabItem>
        </Tabs.TabsGroup>
      }
    />
  )
}
