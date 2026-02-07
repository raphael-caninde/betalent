'use client'

import { useTranslations } from 'next-intl'

import { Header } from '../..'
import { useRouter } from '@/hooks'
import { Tabs } from '@clickmax/ui'
import Link from 'next/link'
import { useEffect } from 'react'
import { sellerActions } from '@/store/ducks/seller'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'

export default function LocalHeader () {
  const t = useTranslations('Profile.Header')

  const { isProfile, isWallet, isCards, isPans, isPackages } = useRouter()

  const {
    user: { profile, access },
  } = useSnapshot(globalStore)

  useEffect(() => {
    sellerActions.getSeller()
  }, [])

  return (
    <>
      <Header title={t('title')} />
      <div className={'tabs-container'}>
        <Tabs.TabsGroup>
          <Tabs.TabItem active={isProfile && !isWallet && !isCards && !isPans && !isPackages}>
            <Link href='/profile'>{t('account')}</Link>
          </Tabs.TabItem>
          <Tabs.TabItem active={isWallet}>
            <Link href='/profile/wallet'>{t('wallet')}</Link>
          </Tabs.TabItem>
          {
            access?.features?.plan_type !== 'outsider' && (
              <>
                {
                  !access?.features?.ticto_code && (
                    <Tabs.TabItem active={isCards}>
                      <Link href='/profile/cards'>{t('cards')}</Link>
                    </Tabs.TabItem>
                  )
                }
                <Tabs.TabItem active={isPans}>
                  <Link href='/profile/plans'>{t('plans')}</Link>
                </Tabs.TabItem>
                {
                  profile?.flags?.plansEnabled && (
                    <Tabs.TabItem active={isPackages}>
                      <Link href='/profile/packages'>{t('packages')}</Link>
                    </Tabs.TabItem>
                  )
                }
              </>
            )
          }
        </Tabs.TabsGroup>
      </div>
    </>
  )
}
