'use client'

import { useTranslations } from 'next-intl'
import { Button } from '@clickmax/ui'
import { useSnapshot } from 'valtio'
import Link from 'next/link'

import { triggerGTagEvent } from '@/utils/triggerGTagEvent'
import { Icons } from '@/components/atoms'
import { globalStore } from '@/store'
import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('Domains.Header')

  const {
    domain: { listAll },
  } = useSnapshot(globalStore)

  const title = t('title')

  return (
    <Header
      title={title}
      buttonChildren={listAll && listAll.data?.length > 0 &&
        <div className='flex gap-10 justify-end'>
          <Button size='large' variant='outlined' asChild className='flex gap-3'>
            <Link
              href='/domains/buy'
              onCLick={() =>
                triggerGTagEvent('click', {
                  event_label: 'CTA comprar domínio',
                  event_category: 'domain',
                })
              }
            >
              <Icons.CartDomains
                width={24}
                height={24}
                className='transition-colors stroke-black-base'
              />
              {t('buy')}
            </Link>
          </Button>
          <Button size='large' asChild className='flex gap-3'>
            <Link
              href='/domains/create'
              onCLick={() =>
                triggerGTagEvent('click', {
                  event_label: 'CTA adicionar domínio',
                  event_category: 'domain',
                })
              }
            >
              <Icons.PlusCircle
                width={24}
                height={24}
                className='transition-colors stroke-white'
              />
              {t('create')}
            </Link>
          </Button>
        </div>
      }
    />
  )
}
