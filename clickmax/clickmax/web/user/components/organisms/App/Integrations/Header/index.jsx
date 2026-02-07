'use client'

import { useTranslations } from 'next-intl'
import { Button } from '@clickmax/ui'
import { useSnapshot } from 'valtio'
import { useEffect } from 'react'
import Link from 'next/link'

import { globalStore } from '@/store'
import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('Integrations.Header')

  const title = t('title')
  const subtitle = t('subtitle')

  const {
    integration: { listAll },
  } = useSnapshot(globalStore)

  useEffect(() => {
    document?.getElementById('main-container')?.classList.add('bg-gray-base')

    return () =>
      document?.getElementById('main-container')?.classList.remove('bg-gray-base')
  }, [])

  return (
    <Header
      title={title}
      description={listAll && listAll.data?.length > 0 && subtitle}
      articleId={91}
      buttonChildren={
        (listAll.data && listAll.data.length > 0) &&
        <Button size='large' asChild className='flex gap-3'>
          <Link
            href='/integrations/select-integration'
          >
            {t('create')}
          </Link>
        </Button>
      }
    />
  )
}
