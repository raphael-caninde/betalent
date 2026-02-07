import { listener } from '@clickmax/base-events'
import { CheckoutSubscriptionCreatedV1 } from '@clickmax/payments-events'
import { createDispatcher } from './index.js'

// TODO: manter por compatibilidade, remover após integração do evento UserCreateV1 no payments
export const CheckoutSubscriptionCreatedV1Listener = listener(
  CheckoutSubscriptionCreatedV1,
  async(ctx, data) => {
    const dispatcher = createDispatcher(ctx.eventsDb, ctx.createUser, ctx.logger)
    await dispatcher.registerService()
    if (
      data.ownerId === env.CLICKMAX_API_OWNER_ID &&
      ![
        env.CLICKMAX_MONEY_CLUB_OFFER_ID,
        env.CLICKMAX_MONEY_CLUB_BUMP_OFFER_ID,
        'a8d26159-0d42-4459-8992-f88221b082b9',
        '011ba55b-30c5-4251-a00c-08c05b499e16',
        'e66c04e3-47f9-49fb-ac66-c7ae88756da0',
        '99af2f0e-44e7-45ae-9520-49d63303ce2e',
        '74a46c8d-3a67-43ae-8d17-2598bccf2572',
        '6b0a5370-ec07-4dcb-8f55-94fcd9e4d315',
        'c393e64c-a34d-4192-bec1-f4deaa5abd86',
      ].includes(data.offerId)
    ) {
      const [firstName, lastName] = data.buyerName.split(/(?<=^\S+)\s/)
      await ctx.createUser({
        id: data.buyerId,
        firstName,
        lastName,
        email: data.buyerEmail,
      }, dispatcher)
    }
  },
)
