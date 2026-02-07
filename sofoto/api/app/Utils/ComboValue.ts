import { DateTime } from 'luxon'

import Pricing from 'App/Models/Pricing'

import { PricingCalculator } from './PricingCalculator'

export function ComboValue(pricing: Pricing, imagesLength: number, imageDate: string): number {
  const calculator = new PricingCalculator(pricing)

  return calculator.getGroupPrice(imagesLength, DateTime.fromISO(imageDate).toJSDate()).price
}
