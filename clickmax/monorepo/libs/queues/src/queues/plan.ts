export type PlanQueue = {
  checkStatus: any
  hotmartSubscription: Subscription
  tictoSubscription: Subscription
  outsiderSubscription: any
  stripeSubscription: Subscription
  tmbSubscription: Subscription
}

type Subscription = {
  ownerId: string
  buyer: {
    name: string
    email: string
    document?: string
    telephone: {
      countryCode?: string
      areaCode?: string
      number?: string
    }
    address?: {
      number?: string
      street?: string
      complement?: string
      neighborhood?: string
      city?: string
      state?: string
      country?: string
      zipCode?: string
    }
    code?: string
  }
  status: string
  value: number
  product: string
  offer: string
  order: string
  transaction: string
  subscription?: string
  platformExternalId?: string // To accept multiple API accounts
  method: string
  installments?: number
  trial?: number // In days
  accessFor?: number // In days
  subscriptionInterval?: number // In months
  canceledAt?: string // ISO date string
  createdAt?: string // ISO date string
}
