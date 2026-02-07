export const subscriptionStringFilters = [
  'contactName',
  'contactEmail',
  'contactDocument',
  'transactionRecurrence',
  'transactionShortenId',
  'offerName',
  'transactionId',
] as const

export const subscriptionArrayFilters = [
  'contactStatus',
  'contactTags',
  'utmSource',
  'utmMedium',
  'utmCampaign',
  'utmTerm',
  'utmContent',
  'subscriptionStatus',
  'transactionStatus',
  'projectIds',
  'productIds',
  'offerIds',
  'currency',
  'transactionType',
  'subscriptionPlan',
] as const

export const subscriptionDateFilters = [
  'lastBuyPeriod',
  'membershipPeriod',
  'transactionCreatedPeriod',
  'subscriptionCreatedPeriod',
] as const

export const subscriptionRangeFilters = ['valueOfLastPurchase'] as const

export const subscriptionFilters = [
  ...subscriptionDateFilters,
  ...subscriptionArrayFilters,
  ...subscriptionRangeFilters,
  ...subscriptionStringFilters,
] as const
