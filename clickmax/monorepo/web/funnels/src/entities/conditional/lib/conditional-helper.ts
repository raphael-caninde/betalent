import type { ConditionalOffer, Offer } from '@/shared/model/offer'

const conditionsMap = [null, true, false]

function isDuplicate(
  selectedOffers: ConditionalOffer[][],
  selectedStep: number,
  offer: Offer,
): boolean {
  return selectedOffers[selectedStep]!.some((existingOffer) => existingOffer.id === offer.id)
}

function excludeDuplicateOffer(
  selectedOffers: ConditionalOffer[][],
  selectedStep: number,
  offer: Offer,
): ConditionalOffer[] {
  return selectedOffers[selectedStep]!.filter((existingOffer) => existingOffer.id !== offer.id)
}

export function addConditionalOffersStep(
  selectedConditionalOffer: ConditionalOffer[][] | null,
  selectedStep: number,
  offer: Offer,
): ConditionalOffer[][] {
  const selectedOffers = selectedConditionalOffer ? [...selectedConditionalOffer] : []

  if (!selectedOffers[selectedStep]) {
    selectedOffers[selectedStep] = []
  }

  if (selectedStep === 0) {
    const isDuplicateOffer = isDuplicate(selectedOffers, selectedStep, offer)
    if (!isDuplicateOffer) {
      selectedOffers[selectedStep]!.push({
        ...offer,
        offerCondition: conditionsMap[selectedStep] as boolean,
      })
    } else {
      selectedOffers[selectedStep] = excludeDuplicateOffer(selectedOffers, selectedStep, offer)
    }
  } else {
    const isDuplicateOffer = isDuplicate(selectedOffers, selectedStep, offer)

    if (!isDuplicateOffer) {
      selectedOffers[selectedStep] = [
        {
          ...offer,
          offerCondition: conditionsMap[selectedStep] as boolean,
        },
      ]
    } else {
      selectedOffers[selectedStep] = excludeDuplicateOffer(selectedOffers, selectedStep, offer)
    }
  }

  return selectedOffers
}

export function addConditionalStep(selectedStep: number, conditionalStepsLength: number): number {
  if (selectedStep < conditionalStepsLength) {
    return selectedStep + 1
  }
  return selectedStep
}
