'use client'

import { Typography } from '@/components/atoms'
import { Modals } from '@/constants'
import { globalStore } from '@/store'
import { checkoutActions } from '@/store/ducks/checkout'
import { modalActions } from '@/store/ducks/modal'
import { Icons, SectionBox } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { useSnapshot } from 'valtio'
import DeleteCard from './DeleteCreditCardModal'
import AddCardDrawer from './AddCardDrawer'
import { RadioGroupCards } from '@/components/molecules'

export default function Cards () {
  const t = useTranslations('Profile.Payments')
  const {
    checkout: { showCards, defaultCard, createCard, deleteCreditCard },
  } = useSnapshot(globalStore)

  useEffect(() => {
    checkoutActions.showCards()
  }, [createCard.isSuccess, defaultCard.isSuccess, deleteCreditCard.isSuccess])

  const [cards, setCards] = useState([])

  const toggleDefaultCard = async (e) => {
    await checkoutActions.defaultCard({
      cardId: e.target.value,
    })
  }

  useEffect(() => {
    if (showCards.isSuccess) {
      const cards = showCards.data
        ?.map((card) => {
          if (card.brand) {
            return {
              id: card.id,
              value: card.id,
              brand: card.brand,
              lastDigits: card.lastDigits,
              isDefault: card.isDefault,
            }
          }
          return null
        })
        .filter(Boolean)

      setCards(cards)
    }
  }, [showCards.isSuccess])

  return (
        <>
            <SectionBox.Assembled title={t('Payment.title')} subtitle={t('Payment.description')} >
              <div className='w-full max-w-[704px]'>
                {cards && cards.length > 0
                  ? (
                    <>
                        <RadioGroupCards
                            name='cards'
                            value={cards.find(card => card?.isDefault)}
                            options={cards}
                            onChange={toggleDefaultCard}
                        />
                        <div className='flex gap-2 items-center cursor-pointer'
                            onClick={() => modalActions.open({ id: Modals.ADD_CREDIT_CARD })}
                        >
                            <Icons.Plus width={12} height={12} className='stroke-primary-700' />
                            <p className='text-sm font-medium text-primary-700'>{t('Plan.card')}</p>
                        </div>
                    </>
                    )
                  : (
                        <div
                            onClick={() => modalActions.open({ id: Modals.ADD_CREDIT_CARD })}
                            className='w-full flex justify-center items-center gap-4 p-6 rounded-2xl border border-details-line active:bg-details-focus cursor-pointer'
                        >
                            <Icons.PlusCircle
                                width={24}
                                height={24}
                                className='stroke-primary-800'
                            />
                            <Typography.Subtitle size='sm' className='text-primary-800'>
                                {t('Payment.addPayment')}
                            </Typography.Subtitle>
                        </div>
                    )}
              </div>
            </SectionBox.Assembled>
            <AddCardDrawer />
            <DeleteCard />
        </>
  )
}
