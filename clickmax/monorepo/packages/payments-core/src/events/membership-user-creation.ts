import { listener } from '@clickmax/base-events'
import { MembershipUserCreationV1 } from '@clickmax/payments-events'
import type { DispatcherContext } from './dispatcher.js'

export const MembershipUserCreationV1Listener = listener(
  MembershipUserCreationV1,
  async (ctx: DispatcherContext, data) => {
    const address = data.buyer.address
    await ctx.paymentsServices!.membership.createMembership(
      {
        name: data.buyer.name,
        email: data.buyer.email,
        document: data.buyer.document,
        telephone: data.buyer.telephone,
        address: address
          ? {
              street: address.street,
              number: address.number,
              complement: address.complement,
              neighborhood: address.neighborhood,
              city: address.city,
              state: address.state,
              country: address.country,
              zipCode: address.zipCode,
            }
          : null,
      },
      {
        platform: data.offer.platform,
        url: data.offer.url,
        productId: data.offer.productId,
        tokens: {
          apiKey: data.offer.tokens.apiKey,
          apiSecret: data.offer.tokens.apiSecret,
        },
      },
    )
  },
)
