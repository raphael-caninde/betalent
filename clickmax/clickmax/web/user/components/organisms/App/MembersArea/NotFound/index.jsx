'use strick'

import { useTranslations } from 'next-intl'
import { ElevioCategories, Drawers } from '@/constants'
import { EmptyBox } from '@clickmax/ui'
import { Button } from '@/components/atoms'
import { ElevioModal } from '@/components/molecules'
import { drawerActions } from '@/store/ducks/drawer'

export default function NotFound () {
  const t = useTranslations('MembersArea.NotFound')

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
      <EmptyBox.Box title={t('title')} subtitle={<span className='flex max-w-[600px]'>{t('subtitle')}</span>} button={<Button className='btn btn-primary' onClick={() => {
        drawerActions.open({
          id: Drawers.CREATE_MEMBERS_AREA,
        })
      }}>{t('create')}</Button>} />
      <div className='flex w-full justify-center gap-6 mb-10'>
        {cards.map((card, index) => (
          <EmptyBox.Card
            key={index}
            title={<span className='flex max-w-[274px]'>{t(card.title)}</span>}
            descriptions={card.descriptions}
          />
        ))}
      </div>
      <ElevioModal category={t('category')} categoryId={ElevioCategories.LEADS} />
    </div>
  )
}
