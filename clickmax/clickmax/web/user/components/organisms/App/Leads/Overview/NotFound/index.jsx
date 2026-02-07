'use client'

import { Drawers } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { Button, EmptyBox } from '@clickmax/ui'
import { useTranslations } from 'next-intl'

export default function NotFound () {
  const t = useTranslations('Leads.NotFound')

  const descriptionPages = [
    `${t('Card1.description1')}`,
    `${t('Card1.description2')}`,
    `${t('Card1.description3')}`,
  ]

  const descriptionPages2 = [
    `${t('Card2.description1')}`,
    `${t('Card2.description2')}`,
    `${t('Card2.description3')}`,
  ]

  const descriptionPages3 = [
    `${t('Card3.description1')}`,
    `${t('Card3.description2')}`,
    `${t('Card3.description3')}`,
  ]

  const cards = [
    { title: 'Card1.title', descriptions: descriptionPages },
    { title: 'Card2.title', descriptions: descriptionPages2 },
    { title: 'Card3.title', descriptions: descriptionPages3 },
  ]

  return (
    <div>
      <div className='flex flex-col w-full max-w-[640px] items-center justify-center text-center mt-[148px] mb-[128px] gap-8 mx-auto'>
        <h1 className='font-semibold text-black-base text-[40px] leading-[120%] -tracking-[0.8px]'>
          {t('title')}
        </h1>
        <p className='flex text-base text-gray-700 font-semibold leading-[130%] -tracking-[0.8px]'>
          {t('subtitle')}
        </p>
        <Button size='large' className='min-w-[219px]' onClick={() => modalActions.open({ id: Drawers.EMPTY_LEADS })}>
          {t('Add')}
        </Button>
      </div>
      <div className='flex w-full justify-center gap-6 mb-10'>
        {cards.map((card, index) => (
          <EmptyBox.Card
            key={index}
            title={<span className='flex max-w-[274px]'>{t(card.title)}</span>}
            descriptions={card.descriptions}
            className='max-w-[392px] h-[280px] flex flex-col justify-between'
          />
        ))}
      </div>
    </div>
  )
}
