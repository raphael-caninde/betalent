import { httpErrors } from '@fastify/sensible'
import type { getMembershipProductsParams } from './models.js'
import type { CreateMembershipOfferPayload, CreateMembershipUserPayload } from './platforms/base.js'
import { getMembershipPlatform } from './platforms/factory.js'

export class MembershipService {
  async createMembership(buyer: CreateMembershipUserPayload, offer: CreateMembershipOfferPayload) {
    const platform = await getMembershipPlatform(offer)

    if (!platform) {
      throw httpErrors.badRequest('membershipPlatform not found')
    }

    return await platform.createCustomer(buyer, offer)
  }

  async listProducts(params: getMembershipProductsParams) {
    const membershipData = {
      platform: params.platform,
      url: params.url,
      productId: '',
      tokens: {
        apiKey: params.apiKey,
        apiSecret: params.apiSecret,
      },
    }
    const platform = await getMembershipPlatform(membershipData)

    if (!platform) {
      throw httpErrors.badRequest('membershipPlatform not found')
    }

    return await platform.listProducts(membershipData)
  }
}
