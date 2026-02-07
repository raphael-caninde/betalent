import { SectionBox } from '@clickmax/ui'
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import RadioGroupCards from '@/components/molecules/radio-group-cards'
import {
  useDefaultCardMutation,
  useShowCardsMutation,
} from '@/services/payments/use-payment-mutation'
import { openAddCardDrawer } from '@/store/drawers/open-drawers'

export const Route = createFileRoute('/_auth/$org/settings/_profile-layout/profile/cards/')({
  component: Cards,
})

interface Card {
  id: string
  value: string
  brand: string
  lastDigits: string
  isDefault: boolean
}

function Cards() {
  const { t: translations } = useTranslation()
  const t = translations('Profile.Payments', { returnObjects: true })

  const [initialCards, setInitialCards] = useState<Card[]>([])

  const {
    mutate: showCards,
    isSuccess: isSuccessShowCards,
    data: showCardsData,
  } = useShowCardsMutation()

  const { mutate: defaultCard, isSuccess: isSuccessDefaultCard } = useDefaultCardMutation()

  const toggleDefaultCard = (e: { target: { value: string } }) => {
    defaultCard({
      cardId: e.target.value,
    })
  }

  useEffect(() => {
    showCards()
  }, [isSuccessDefaultCard, showCards])

  useEffect(() => {
    if (isSuccessShowCards) {
      const cards = showCardsData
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
        .filter((card): card is Card => card !== null)

      setInitialCards(cards)
    }
  }, [isSuccessShowCards, showCards, showCardsData])

  return (
    <SectionBox.Assembled
      title={t.Payment.title}
      subtitle={t.Payment.description}
      rootClassName="!h-auto"
    >
      <div className="w-full max-w-[704px]">
        {initialCards && initialCards.length > 0 ? (
          <>
            <RadioGroupCards
              name="cards"
              value={initialCards.find((card) => card?.isDefault) || null}
              options={initialCards}
              onChange={toggleDefaultCard}
            />
            <button
              type="button"
              className="flex cursor-pointer items-center gap-2"
              onClick={() => void openAddCardDrawer()}
            >
              <Icons.Plus width={12} height={12} className="stroke-primary-700" />
              <p className="font-medium text-primary-700 text-sm">{t.Plan.card}</p>
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => void openAddCardDrawer()}
            className="flex w-full max-w-[744px] cursor-pointer items-center justify-center gap-4 rounded-2xl bg-[#0000000A] p-3 active:bg-details-focus"
          >
            <Icons.PlusCircle width={24} height={24} className="stroke-neutral-900" />
            <p className="text-neural-900">{t.Payment.addPayment}</p>
          </button>
        )}
      </div>
    </SectionBox.Assembled>
  )
}
