import { tp } from '@clickmax/api-utils'
import { AutocompleteRoutes } from './routes/autocomplete.js'
import { BuyerRoutes } from './routes/buyers.js'
import { CardRoutes } from './routes/cards.js'
import { CheckoutRoutes } from './routes/checkout.js'
import { InternalCheckoutRoutes } from './routes/checkout-internal.js'
import { CustomCheckoutRoutes } from './routes/custom-checkouts.js'
import { DashboardRoutes } from './routes/dashboard.js'
import { MCCsRoutes } from './routes/mccs.js'
import { MembershipRoutes } from './routes/memberships.js'
import { PlansRoutes } from './routes/plans.js'
import { ReportRoutes } from './routes/reports.js'
import { SellerRoutes } from './routes/sellers.js'
import { SubscriptionRoutes } from './routes/subscription.js'
import { TransactionRoutes } from './routes/transactions.js'

export const coreRoutes = tp(async (scope) => {
  await scope
    .register(BuyerRoutes)
    .register(CardRoutes)
    .register(CheckoutRoutes)
    .register(CustomCheckoutRoutes)
    .register(DashboardRoutes)
    .register(InternalCheckoutRoutes)
    .register(MembershipRoutes)
    .register(MCCsRoutes)
    .register(SellerRoutes)
    .register(SubscriptionRoutes)
    .register(TransactionRoutes)
    .register(ReportRoutes)
    .register(PlansRoutes)
    .register(AutocompleteRoutes)
})
