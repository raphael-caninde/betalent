'use client'

import { Drawer, RadioGroupCards } from '@/components/molecules'
import { Drawers } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { globalActions, globalStore } from '@/store'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { checkoutActions } from '@/store/ducks/checkout'
import { Button } from '@clickmax/ui'
import { useRouter } from 'next/navigation'

export default function ListCardsDrawer () {
  const t = useTranslations('Profile.Drawers.listCards')
  const router = useRouter()

  const {
    modal: { id, info },
    checkout: { showCards, defaultCardPlan },
  } = useSnapshot(globalStore)

  const handleClose = () => modalActions.close()

  const [cards, setCards] = useState([])
  const [selectedCard, setSelectedCard] = useState()

  useEffect(() => {
    if (showCards.isSuccess && info?.card && showCards.data.length > 0) {
      const cards = showCards.data
        ?.map((card) => {
          if (card.brand) {
            return {
              id: card.id,
              value: card.id,
              brand: card.brand,
              lastDigits: card.lastDigits,
              isDefault: card.id === info.card?.id,
            }
          }
          return null
        })
        .filter(Boolean)

      setCards(cards)
      setSelectedCard(cards.find(card => card?.isDefault))
    }

    if (showCards.isSuccess && showCards.data.length === 0 && id === Drawers.LIST_CARDS) {
      router.push('/profile/cards')
      handleClose()
    }
  }, [showCards.isSuccess, info])

  const toggleDefaultCard = async () => {
    const { isSuccess } = await checkoutActions.defaultCardPlan({
      id: info.id,
      updateSubscriptionBody: { cardId: selectedCard.id },
    })

    if (isSuccess) {
      handleClose()
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })

      return
    }

    handleClose()
    globalActions.toast.open({
      type: 'error',
      title: t('Toast.titleError'),
      description: t('Toast.descriptionError'),
    })
  }

  const handleDefaultCard = async (e) => {
    setSelectedCard(cards.find(card => card?.id === e.target.value))
  }

  return (
    <Drawer open={id === Drawers.LIST_CARDS} onOpenChange={handleClose}>
      <Drawer.Body className='sm:max-w-[470px]'>
        <Drawer.Close onClick={handleClose} />
        <Drawer.Title>{t('title')}</Drawer.Title>
        <div>
          {(cards && cards?.length > 0 && selectedCard) && (
            <>
              <RadioGroupCards
                name='cards'
                value={selectedCard}
                options={cards}
                onChange={handleDefaultCard}
                disableDelete
              />
            </>
          )}
        </div>
        <Button onClick={toggleDefaultCard} className='max-w-[266px] m-auto mt-20 flex justify-center items-center' disabled={defaultCardPlan.isLoading} isLoading={defaultCardPlan.isLoading}>{t('save')}</Button>
      </Drawer.Body>
    </Drawer>
  )
}
