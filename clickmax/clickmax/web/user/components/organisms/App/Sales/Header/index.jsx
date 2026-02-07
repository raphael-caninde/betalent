'use client'

import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'
import { Tabs } from '@clickmax/ui'
import Link from 'next/link'
import { globalStore } from '@/store'
import { useRouter } from '@/hooks'
import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('Sales.Header')

  const { isExternalProduct } = useRouter()

  const {
    user: { access },
  } = useSnapshot(globalStore)

  return (
    <Header
      title={t('title')}
      tabs={
        <Tabs.TabsGroup>
          <Tabs.TabItem active={!isExternalProduct}>
            <Link href="/sales">{t('internalProducts')}</Link>
          </Tabs.TabItem>
          {access?.features?.plan_type !== 'outsider' && (
            <>
              <Tabs.TabItem active={isExternalProduct}>
                <Link href="/sales/external-products">
                  {t('externalProducts')}
                </Link>
              </Tabs.TabItem>
            </>
          )}
        </Tabs.TabsGroup>
      }
    />
  )
}
