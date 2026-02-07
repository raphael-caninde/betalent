'use client'

import { ElevioModal } from '@/components/molecules'
import { ElevioCategories } from '@/constants'
import { EmptyBox, Button } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useParams } from 'next/navigation'

export default function NotFound () {
  const t = useTranslations('Cloakers.NotFound')

  const { projectSlug } = useParams()

  const descriptionCloakers = [
    `${t('Card1.description1')}`,
    `${t('Card1.description2')}`,
    `${t('Card1.description3')}`,
  ]

  const descriptionCloakers2 = [
    `${t('Card2.description1')}`,
    `${t('Card2.description2')}`,
    `${t('Card2.description3')}`,
  ]

  const descriptionCloakers3 = [
    `${t('Card3.description1')}`,
    `${t('Card3.description2')}`,
    `${t('Card3.description3')}`,
  ]

  const cards = [
    { title: 'Card1.title', descriptions: descriptionCloakers },
    { title: 'Card2.title', descriptions: descriptionCloakers2 },
    { title: 'Card3.title', descriptions: descriptionCloakers3 },
  ]

  return (
    <div>
      <EmptyBox.Box title={t('title')} subtitle={<span className='flex max-w-[562px]'>{t('subtitle')}</span>} button={<Button size='large' className='min-w-[150px]' asChild><Link href={`/projects/${projectSlug}/cloakers/create`}>{t('create')}</Link></Button>} />
      <div className='flex w-full justify-center gap-6 mb-10'>
        {cards.map((card, index) => (
          <EmptyBox.Card
            key={index}
            title={<span className='flex max-w-[274px]'>{t(card.title)}</span>}
            descriptions={card.descriptions}
            className='max-w-[392px]'
          />
        ))}
      </div>
      <ElevioModal category="Cloakers" categoryId={ElevioCategories.CLOAKERS} />
    </div>
  )
}
