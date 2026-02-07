import type {
  GetBuyerPurchases2xxAddonsItem,
  GetBuyerPurchases2xxPlansItem,
} from '@clickmax/payments-sdk'
import { Button } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import RadioGroupCards from '@/components/molecules/radio-group-cards'
import { useSheet } from '@/hook/use-sheet'
import {
  useDefaultCardMutation,
  useShowCardsMutation,
} from '@/services/payments/use-payment-mutation'
import { Sheet, SheetContent, SheetHeader } from '@/shared/ui/sheet'

interface Card {
  id: string
  value: string
  brand: string
  lastDigits: string
  isDefault: boolean
}

export const ListCreditCarsDrawer = NiceModal.create(
  (plan: GetBuyerPurchases2xxPlansItem | GetBuyerPurchases2xxAddonsItem) => {
    const { visible, close } = useSheet()

    const { t: translations } = useTranslation()
    const t = translations('Profile.Drawers.listCards', {
      returnObjects: true,
    })

    const [initialCards, setInitialCards] = useState<Card[]>([])
    const [selectedCard, setSelectedCard] = useState<Card>()

    const {
      mutate: showCards,
      isSuccess: isSuccessShowCards,
      data: showCardsData,
    } = useShowCardsMutation()

    const {
      mutate: defaultCard,
      isSuccess: isSuccessDefaultCard,
      isPending,
    } = useDefaultCardMutation()

    const toggleDefaultCard = (e: React.MouseEvent<HTMLButtonElement>) => {
      defaultCard({
        cardId: (e.target as HTMLButtonElement).value,
      })
    }

    useEffect(() => {
      showCards()
    }, [isSuccessDefaultCard, showCards])

    useEffect(() => {
      if (isSuccessShowCards && plan?.card) {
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
        setSelectedCard(cards.find((card) => card?.isDefault))
      }
    }, [isSuccessShowCards, plan?.card, showCards, showCardsData])

    const handleDefaultCard = (event: { target: { name: string; value: string } }) => {
      setSelectedCard(initialCards.find((card) => card?.id === event.target.value))
    }

    return (
      <Sheet open={visible} onOpenChange={close}>
        <SheetContent
          side="right"
          className="flex h-full flex-col items-start justify-start rounded-none bg-[#fff] sm:max-w-[470px]"
        >
          <SheetHeader>{t.title}</SheetHeader>
          <div>
            {initialCards && initialCards?.length > 0 && selectedCard && (
              <RadioGroupCards
                name="cards"
                value={selectedCard}
                options={initialCards}
                onChange={handleDefaultCard}
                disableDelete
              />
            )}
          </div>
          <Button
            onClick={toggleDefaultCard}
            className="m-auto mt-20 flex max-w-[266px] items-center justify-center"
            disabled={isPending}
            isLoading={isPending}
          >
            {t.save}
          </Button>
        </SheetContent>
      </Sheet>
    )
  },
)
