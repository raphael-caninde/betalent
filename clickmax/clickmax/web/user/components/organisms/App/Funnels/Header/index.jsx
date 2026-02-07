'use client'

import { useParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Button } from '@clickmax/ui'
import { useSnapshot } from 'valtio'
import Link from 'next/link'

import { triggerGTagEvent } from '@/utils/triggerGTagEvent'
import { Icons } from '@/components/atoms'
import { globalStore } from '@/store'
import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('Funnels.Header')
  const { projectSlug } = useParams()

  const {
    funnel: { listAll },
    user: { profile }
  } = useSnapshot(globalStore)

  const title = t('title')
  const subtitle = t('subtitle')

  const createFunnelUrl = profile?.template ? `/projects/${projectSlug}/funnels/create-template` : `/projects/${projectSlug}/funnels/templates`

  return (
    <Header
      title={title}
      description={listAll && listAll.data?.length > 0 && subtitle}
      buttonChildren={
        listAll.data &&
        listAll.data.length > 0 && (
          <Button size='large' asChild className='flex gap-3'>
            <Link
              href={createFunnelUrl}
              onClick={() => {
                triggerGTagEvent('click', {
                  event_label: 'CTA Criar funil menu',
                  event_category: 'funnel',
                })
              }}
            >
              <Icons.Plus
                width={14}
                height={14}
                className='transition-colors stroke-white'
              />
              {t('create')}
            </Link>
          </Button>
        )
      }
    />
  )
}
