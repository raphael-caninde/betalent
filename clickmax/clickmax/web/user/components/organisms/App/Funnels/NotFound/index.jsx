'use client'

import { ElevioModal } from '@/components/molecules'
import { ElevioCategories } from '@/constants'
import { EmptyBox, Button } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'

export default function NotFound () {
  const t = useTranslations('Funnels.NotFound')

  const { projectSlug } = useParams()
  const { user: { profile } } = useSnapshot(globalStore)

  const createFunnelUrl = profile?.template ? `/projects/${projectSlug}/funnels/create-template` : `/projects/${projectSlug}/funnels/templates`

  const descriptionFunnels = [
    `${t('Card1.description1')}`,
    `${t('Card1.description2')}`,
    `${t('Card1.description3')}`,
  ]

  const descriptionFunnels2 = [
    `${t('Card2.description1')}`,
    `${t('Card2.description2')}`,
    `${t('Card2.description3')}`,
  ]

  const descriptionFunnels3 = [
    `${t('Card3.description1')}`,
    `${t('Card3.description2')}`,
    `${t('Card3.description3')}`,
  ]

  const cards = [
    { title: 'Card1.title', descriptions: descriptionFunnels },
    { title: 'Card2.title', descriptions: descriptionFunnels2 },
    { title: 'Card3.title', descriptions: descriptionFunnels3 },
  ]

  return (
    <div>
      <EmptyBox.Box
        title={
          <span className='font-semibold text-black-base text-center text-[40px] leading-[120%] -tracking-[0.8px]'>
            {t('title')}
          </span>
        }
        subtitle={
          <span className='flex max-w-[562px] text-base text-gray-700 font-semibold leading-[130%] -tracking-[0.08px] -mt-10 mb-4'>
            {t('subtitle')}
          </span>
        }
        button={
          <Button size='large' className='min-w-[219px] min-h-[48px] font-semibold text-sm' asChild>
            <Link href={createFunnelUrl}>
              {t('create')}
            </Link>
          </Button>
        }
      />

      <div className='flex w-full justify-center gap-6 mb-10'>
        {cards.map((card, index) => (
          <EmptyBox.Card
            key={index}
            title={<span className='flex max-w-[274px]'>{t(card.title)}</span>}
            descriptions={card.descriptions}
            className='flex flex-col max-w-[392px] gap-[108px]'
          />
        ))}
      </div>

      <ElevioModal category="Funis" categoryId={ElevioCategories.FUNNEL} />
    </div>
  )
}
