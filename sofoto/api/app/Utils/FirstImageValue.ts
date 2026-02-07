import { DateTime } from 'luxon'

import Pricing from 'App/Models/Pricing'

export function FirstImageValue(pricing: Pricing, imageDate) {
  return -DateTime.fromISO(imageDate).diffNow('days').get('day') >= 21
    ? Number(pricing.thirtyDaysPrice)
    : Number(pricing.normalPrice)
}
