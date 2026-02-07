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
  const t = useTranslations('Pages.Header')
  const { projectSlug } = useParams()

  const {
    page: { listAll },
    user: { profile }
  } = useSnapshot(globalStore)

  const title = t('title')
  const subtitle = t('subtitle')

  const createPageUrl = profile?.template ? `/projects/${projectSlug}/pages/create-template` : `/projects/${projectSlug}/pages/templates`

  return (
    <Header
      title={title}
      description={listAll && listAll.data?.length > 0 && subtitle}
      buttonChildren={listAll && listAll.data?.length > 0 &&
        <Button size='large' asChild className='flex gap-3'>
          <Link
            href={createPageUrl}
            onClick={() => {
              triggerGTagEvent('click', {
                event_label: 'CTA criar',
                event_category: 'pages',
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
