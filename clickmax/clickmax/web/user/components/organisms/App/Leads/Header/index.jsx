'use client'

import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'
import { Tabs } from '@clickmax/ui'
import Link from 'next/link'

import { globalStore } from '@/store'
import { useRouter } from '@/hooks'
import { Header } from '../..'

export default function LocalHeader ({ title, subtitle }) {
  const t = useTranslations('Leads.Header')

  const { isLeadsList, isTags } = useRouter()

  const {
    user: { profile },
  } = useSnapshot(globalStore)

  return (
    <Header
      title={title}
      description={subtitle}
      articleId={116}
      tabs={
        <Tabs.TabsGroup>
          <Tabs.TabItem active={!isLeadsList && !isTags}>
            <Link href={'/leads'}>{t('tabs')}</Link>
          </Tabs.TabItem>
          {
            profile?.flags?.crmEnabled && (
              <>
                <Tabs.TabItem active={isLeadsList}>
                  <Link href={'/leads/lists'}>{t('tabs1')}</Link>
                </Tabs.TabItem>
                <Tabs.TabItem active={isTags}>
                  <Link href={'/leads/tags'}>{t('tabs3')}</Link>
                </Tabs.TabItem>
              </>
            )}
        </Tabs.TabsGroup>
      }
    />
  )
}
