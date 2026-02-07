'use client'

import { useTranslations } from 'next-intl'
import { useEffect } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

import { sellerActions } from '@/store/ducks/seller'
import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('Seller.Header')
  const query = useSearchParams()
  const affiliateHash = query.get('affiliateHash')

  useEffect(() => {
    sellerActions.getSeller()
  }, [])

  return (
    <>
      <Header title={t('title')} navigation={<Link href={affiliateHash ? `/welcome-affiliate/${affiliateHash}` : '/profile/wallet'}>{t('back')}</Link>} />
    </>
  )
}
