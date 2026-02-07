'use client'

import { useTranslations } from 'next-intl'
import { Tabs } from '@clickmax/ui'
import Link from 'next/link'

import { useRouter } from '@/hooks'
import { Header } from '../..'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'

export default function LocalHeader () {
  const t = useTranslations('Affiliates.Header')
  const { isAffiliates, isMyAffiliates, isAffiliatesRequests } = useRouter()
  const { user: { profile }, marketplace } = useSnapshot(globalStore)

  return (
    <Header
      title={t('title')}
      tabs={
        <Tabs.TabsGroup>
          <Tabs.TabItem active={isAffiliates && !isMyAffiliates && !isAffiliatesRequests}>
            <Link href='/affiliates'>{t('affiliates')}</Link>
          </Tabs.TabItem>
          <Tabs.TabItem active={isMyAffiliates}>
            <Link href='/affiliates/my-affiliates'>{t('myAffiliates')}</Link>
          </Tabs.TabItem>
          {profile?.flags?.affiliatesV2Enabled && (
            <Tabs.TabItem active={isAffiliatesRequests}>
              <Link href='/affiliates/affiliates-requests'>
                <div className='flex gap-3 align-center relative'>
                  <p>{t('affiliatesRequests')}</p>
                  {(marketplace.listAllRequests.data && marketplace.listAllRequests.data.length > 0) && <span className='text-xs bg-primary-100 text-primary rounded-full p-2 absolute -right-10 -top-2'>{marketplace.listAllRequests.data.length}</span>}
                </div>
              </Link>
            </Tabs.TabItem>)
          }

        </Tabs.TabsGroup>
      }
    />
  )
}
