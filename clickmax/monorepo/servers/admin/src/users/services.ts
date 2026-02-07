import type { FastifyBaseLogger } from 'fastify'
import type { AdminDispatcher } from '../events/plugin.js'
import { definedInProd } from '../util/assert.js'
import { Env } from '../util/environment.js'
import type { CreateUserSchema } from './models.js'

export class UsersService {
  constructor(private dispatcher = definedInProd<AdminDispatcher>('dispatcher')) {}

  async createUser(dto: CreateUserSchema, logger: FastifyBaseLogger | null) {
    const email = dto.email.trim().toLowerCase()
    const firstName = dto.firstName.trim()
    const lastName = dto.lastName.trim()
    const cpf = dto.cpf?.replace(/\D/g, '')

    return await this.dispatcher?.dispatch(
      'checkout.internal.v1',
      {
        ownerId: Env.CLICKMAX_API_OWNER_ID,
        buyer: {
          email,
          document: cpf || '00000000000',
          code: 'ticto',
          name: `${firstName} ${lastName}`,
          telephone: {
            countryCode: dto.phone?.slice(0, 2),
            areaCode: dto.phone?.slice(2, 4),
            number: dto.phone?.slice(4),
          },
        },
        status: 'trial_started',
        value: 0,
        product: '65064',
        offer: dto.plan,
        order: 'ticto',
        transaction: 'ticto',
        method: 'credit_card',
        subscription: 'ticto-subscription',
        platform: 'ticto',
      },
      {
        mode: 'realtime',
        logger,
      },
    )
  }
}
