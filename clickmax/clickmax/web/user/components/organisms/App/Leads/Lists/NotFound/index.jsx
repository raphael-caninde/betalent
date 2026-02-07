'use client'

import { ElevioModal, CreateListDrawer } from '@/components/molecules'
import { ElevioCategories, Drawers } from '@/constants'
import { Button, EmptyBox } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { modalActions } from '@/store/ducks/modal'

export default function NotFound () {
  const t = useTranslations('Lists.NotFound')

  const descriptionLeads = [
    `${t('Card1.description1')}`,
    `${t('Card1.description2')}`,
    `${t('Card1.description3')}`,
  ]

  const descriptionLeads2 = [
    `${t('Card2.description1')}`,
    `${t('Card2.description2')}`,
    `${t('Card2.description3')}`,
  ]

  const descriptionLeads3 = [
    `${t('Card3.description1')}`,
    `${t('Card3.description2')}`,
    `${t('Card3.description3')}`,
  ]

  const cards = [
    { title: 'Card1.title', descriptions: descriptionLeads },
    { title: 'Card2.title', descriptions: descriptionLeads2 },
    { title: 'Card3.title', descriptions: descriptionLeads3 },
  ]

  return (
    <div>
      <EmptyBox.Box title={t('title')}
        subtitle={
          <Button size='large' className='min-w-[219px]' onClick={() => {
            modalActions.open({ id: Drawers.CREATE_LISTS })
          }
          }>
           {t('create')}
          </Button>}
      />
      <div className='flex w-full justify-center gap-6 mb-10'>
        {cards.map((card, index) => (
          <EmptyBox.Card
            key={index}
            title={<span className='flex max-w-[274px]'>{t(card.title)}</span>}
            descriptions={card.descriptions}
          />
        ))}
      </div>
      <ElevioModal category="Leads" categoryId={ElevioCategories.LEADS} />
      <CreateListDrawer/>
    </div>
  )
}
