import { randomBytes } from 'node:crypto'
import type { ApiKyselyDb } from '@clickmax/models/api'
import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { FastifyInstance } from 'fastify'
import { Env } from '../util/environment.js'

const ONE_DAY = 60 * 60 * 24

export class ExternalService {
  constructor(
    private apiDb: ApiKyselyDb,
    private paymentsDb: PaymentsKyselyDb,
    private redis: FastifyInstance['redis'],
  ) {}

  async getRanking() {
    return await this.paymentsDb
      .selectFrom('AffiliateSplits')
      .innerJoin('GatewaySellers', 'GatewaySellers.id', 'AffiliateSplits.gatewaySellerId')
      .innerJoin('Sellers', 'Sellers.id', 'GatewaySellers.sellerId')
      .leftJoin('Subscriptions', 'Subscriptions.id', 'AffiliateSplits.subscriptionId')
      .leftJoin('GatewayRecurrences', 'GatewayRecurrences.id', 'Subscriptions.gatewayRecurrenceId')
      .leftJoin('Recurrences', 'Recurrences.id', 'GatewayRecurrences.recurrenceId')
      .select(({ fn }) => [
        'Sellers.email',
        'Sellers.firstName',
        'Sellers.lastName',
        fn.sum('AffiliateSplits.amount').$castTo<number>().as('salesInCents'),
        fn.count('AffiliateSplits.amount').$castTo<number>().as('totalSales'),
      ])
      .where('Recurrences.offerId', '=', Env.OUTSIDER_OFFER_ID)
      .where('Subscriptions.status', '=', 'active')
      .groupBy(['Sellers.email', 'Sellers.firstName', 'Sellers.lastName'])
      .orderBy('salesInCents', 'desc')
      .limit(10)
      .execute()
  }

  async getDetails(email: string) {
    const token = randomBytes(32).toString('hex')
    const userAndFunnel = await this.apiDb
      .selectFrom('Users')
      .innerJoin('Projects', 'Projects.ownerId', 'Users.id')
      .innerJoin('Funnels', 'Funnels.projectId', 'Projects.id')
      .innerJoin('Domains', 'Funnels.domainId', 'Domains.id')
      .select([
        'Users.id',
        'Users.firstName',
        'Users.lastName',
        'Users.email',
        'Users.active',
        'Users.createdAt',
        'Users.updatedAt',
        'Users.imageUrl',
        'Users.template',
        'Users.phone',
        'Users.imported',
        'Users.invited',
        'Users.admin',
        'Users.planDuration',
        'Funnels.path as funnelPath',
        'Domains.name as domainName',
      ])
      .where('Users.email', '=', email)
      .where('Projects.isImported', '=', true)
      .where('Projects.active', '=', true)
      .where('Funnels.active', '=', true)
      .where('Funnels.deletedAt', 'is', null)
      .orderBy('Funnels.createdAt', 'desc')
      .executeTakeFirst()

    const [hasSeller, sales] = await Promise.all([
      userAndFunnel
        ? await this.paymentsDb
            .selectFrom('Sellers')
            .where('id', '=', userAndFunnel.id)
            .executeTakeFirst()
        : false,
      userAndFunnel
        ? this.paymentsDb
            .selectFrom('AffiliateSplits')
            .innerJoin('GatewaySellers', 'GatewaySellers.id', 'AffiliateSplits.gatewaySellerId')
            .leftJoin('Subscriptions', 'Subscriptions.id', 'AffiliateSplits.subscriptionId')
            .leftJoin(
              'GatewayRecurrences',
              'GatewayRecurrences.id',
              'Subscriptions.gatewayRecurrenceId',
            )
            .leftJoin('Recurrences', 'Recurrences.id', 'GatewayRecurrences.recurrenceId')
            .select(({ fn }) => [
              fn.sum('AffiliateSplits.amount').$castTo<string>().as('salesInCents'),
              fn.count('AffiliateSplits.amount').$castTo<string>().as('totalSales'),
            ])
            .where('GatewaySellers.sellerId', '=', userAndFunnel.id)
            .where('Recurrences.offerId', '=', Env.OUTSIDER_OFFER_ID)
            .where('Subscriptions.status', '=', 'active')
            .executeTakeFirst()
        : {
            salesInCents: '0',
            totalSales: '0',
          },
    ])

    if (userAndFunnel) {
      const { domainName, funnelPath, ...userData } = userAndFunnel

      await this.redis.set(
        `{clickmax-accounts}:magic-login:${token}`,
        JSON.stringify(userData),
        'EX',
        ONE_DAY,
      )
    }

    return {
      funnelUrl: userAndFunnel
        ? `https://${userAndFunnel.domainName}/${userAndFunnel.funnelPath}`
        : null,
      salesInCents: sales ? +sales.salesInCents : 0,
      totalSales: sales ? +sales.totalSales : 0,
      hasSeller: !!hasSeller,
      magicLoginUrl: userAndFunnel
        ? `${Env.VITE_PLATFORM_BASE_URL}/magic-login?token=${token}&redirect=${
            hasSeller ? 'welcome' : 'seller'
          }`
        : null,
    }
  }
}
