'use client'

import { useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import { Button } from '@clickmax/ui'
import { useSnapshot } from 'valtio'
import Link from 'next/link'

import { triggerGTagEvent } from '@/utils/triggerGTagEvent'
import { Icons } from '@/components/atoms'
import { globalStore } from '@/store'
import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('Cloakers.Header')

  const {
    cloaker: { listAll },
  } = useSnapshot(globalStore)

  const { projectSlug } = useParams()

  const title = t('title')
  const subtitle = t('subtitle')

  return (
    <Header
      title={title}
      description={listAll && listAll.data?.length > 0 && subtitle}
      buttonChildren={listAll.data && listAll.data.length > 0 &&
        <Button size='large' asChild className='flex gap-3'>
          <Link
            href={`/projects/${projectSlug}/cloakers/create`}
            onClick={() => {
              triggerGTagEvent('click', {
                event_label: 'CTA criar',
                event_category: 'cloakers',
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
      }
    />
  )
}
