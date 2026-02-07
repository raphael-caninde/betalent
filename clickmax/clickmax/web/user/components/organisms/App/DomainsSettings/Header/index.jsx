'use client'

import { useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import { useSnapshot } from 'valtio'
import { Tabs } from '@clickmax/ui'
import { useEffect } from 'react'
import Link from 'next/link'

import { globalActions, globalStore } from '@/store'
import { useRouter } from '@/hooks'
import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('DomainSetting')

  const { domainId } = useParams()

  const { domain } = useSnapshot(globalStore)

  const { isDomainsTerms, isDomainsConnections, isDomainsScripts } = useRouter()

  useEffect(() => {
    (async () => {
      await globalActions.domain.show({ domainId })
    })()
  }, [domainId])

  return (
    <>
      <Header
        title={t('config')}
        navigation={<Link href={'/domains'}>{t('back')}</Link>}
        tabs={
          <Tabs.TabsGroup>
            <Tabs.TabItem active={!isDomainsTerms && !isDomainsConnections && !isDomainsScripts}>
              <Link href={`/domains/${domainId}`}>{t('details')}</Link>
            </Tabs.TabItem>
            {domain?.show?.data?.status === 'connected' &&
              <>
                <Tabs.TabItem active={isDomainsScripts}>
                  <Link href={`/domains/${domainId}/scripts`}>Scripts</Link>
                </Tabs.TabItem>
                <Tabs.TabItem active={isDomainsConnections}>
                  <Link href={`/domains/${domainId}/connections`}>{t('connections')}</Link>
                </Tabs.TabItem>
                <Tabs.TabItem active={isDomainsTerms}>
                  <Link href={`/domains/${domainId}/terms`}>{t('terms')}</Link>
                </Tabs.TabItem>
              </>
            }
          </Tabs.TabsGroup>
        }
      />
    </>
  )
}
