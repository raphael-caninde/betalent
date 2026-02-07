import type { ProductsKyselyDb } from '@clickmax/models/products'
import type { FastifyBaseLogger } from 'fastify'
import type { EmailService } from '../email/services.js'
import type { ProductService } from '../products/services.js'
import { Env } from '../util/environment.js'
import type {
  getMembershipProductsParams,
  getMembershipProductsResponse,
  UpdateOfferMembership,
} from './models.js'

export class MembershipService {
  productService!: ProductService

  constructor(
    private productsDb: ProductsKyselyDb,
    private email: EmailService,
  ) {}

  async updateOfferMembership(
    dto: UpdateOfferMembership,
    ownerId: string,
    log: FastifyBaseLogger | null,
  ) {
    const offer = await this.productsDb
      .selectFrom('Offers')
      .select('salesCount')
      .where('id', '=', dto.offerId)
      .executeTakeFirstOrThrow()

    let status: 'incomplete' | 'pending' | 'approved' = 'incomplete'

    if (ownerId === Env.CLICKMAX_OWNER_ID) {
      status = 'approved'
    } else if (!dto.membershipData.platform && offer.salesCount > 0) {
      status = 'pending'
    }

    const offerMembership = await this.productsDb
      .updateTable('Offers')
      .set({
        membershipData: dto.membershipData,
        status,
      })
      .where('id', '=', dto.offerId)
      .where('ownerId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .returning(['membershipData', 'id as offerId', 'name', 'type', 'salesCount'])
      .executeTakeFirstOrThrow()

    if (status === 'pending' && offerMembership.salesCount > 0) {
      await this.email.sendProductReviewEmail(ownerId, offerMembership.name, log)
    }

    return offerMembership
  }

  async listMembershipRooms(params: getMembershipProductsParams, cookie: string) {
    const { apiKey, apiSecret, url, platform } = params

    const queryParams = {
      apiKey,
      apiSecret,
      url,
      platform,
    }

    const filters = Object.entries(queryParams)
      .filter(([, value]) => value !== null)
      .map(([key, value]) => `${key}=${value}`)
      .join('&')

    let filtersString = ''

    if (filters !== '') {
      filtersString = `?${filters}`
    }

    const urlPayments = Env.CLICKMAX_PAYMENTS_API_BASE_URL
    const response = await fetch(`${urlPayments}/membership/products${filtersString}`, {
      method: 'GET',
      headers: {
        Cookie: cookie,
      },
    })

    if (!response.ok) {
      try {
        const json = await response.json()
        console.error(json)
      } catch (error) {
        console.error('Error fetching membership products', error)
      }
    }

    return (await response.json()) as getMembershipProductsResponse
  }
}
