import type { ApiKyselyDb } from '@clickmax/models/api'
import type { CrmKyselyDb } from '@clickmax/models/crm'
import type { FlowsKyselyDb } from '@clickmax/models/flows'
import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import { addMonths } from 'date-fns'
import { getGatewayProvider } from '../gateways/providers/factory.js'
import type { GatewayService } from '../gateways/services.js'
import type { SubscriptionService } from '../subscription/services.js'
import type { PauseOrCancelSubscriptionSchema } from './models.js'

export class PlansService {
  constructor(
    private db: PaymentsKyselyDb,
    private crmDb: CrmKyselyDb,
    private apiDb: ApiKyselyDb,
    private flowsDb: FlowsKyselyDb,
    private subscriptionService: SubscriptionService,
    private gatewayService: GatewayService,
  ) {}

  async getCancelSubscriptionPreviewData(ownerId: string) {
    const [leadsCount, domainsCount, funnelsCount, projectsCount, pagesCount, flowsCount] =
      await Promise.all([
        this.crmDb
          .selectFrom('Leads')
          .where('ownerId', '=', ownerId)
          .select((eb) => eb.fn.countAll().as('count'))
          .executeTakeFirstOrThrow()
          .then((result) => Number(result.count)),
        this.apiDb
          .selectFrom('Domains')
          .where('ownerId', '=', ownerId)
          .select((eb) => eb.fn.countAll().as('count'))
          .executeTakeFirstOrThrow()
          .then((result) => Number(result.count)),
        this.apiDb
          .selectFrom('Funnels')
          .leftJoin('Projects', 'Funnels.projectId', 'Projects.id')
          .where('Projects.ownerId', '=', ownerId)
          .select((eb) => eb.fn.countAll().as('count'))
          .executeTakeFirstOrThrow()
          .then((result) => Number(result.count)),
        this.apiDb
          .selectFrom('Projects')
          .where('ownerId', '=', ownerId)
          .select((eb) => eb.fn.countAll().as('count'))
          .executeTakeFirstOrThrow()
          .then((result) => Number(result.count)),
        this.apiDb
          .selectFrom('Pages')
          .leftJoin('Projects', 'Pages.projectId', 'Projects.id')
          .where('Projects.ownerId', '=', ownerId)
          .select((eb) => eb.fn.countAll().as('count'))
          .executeTakeFirstOrThrow()
          .then((result) => Number(result.count)),
        this.flowsDb
          .selectFrom('Flows')
          .where('Flows.ownerId', '=', ownerId)
          .select((eb) => eb.fn.countAll().as('count'))
          .executeTakeFirstOrThrow()
          .then((result) => Number(result.count)),
      ])

    return {
      leadsCount,
      domainsCount,
      funnelsCount,
      projectsCount,
      pagesCount,
      flowsCount,
    }
  }

  async getOngoingPlansSubscriptionChanges(ownerId: string) {
    const plansSubscriptionChanges = await this.db
      .selectFrom('PlansSubscriptionChanges')
      .where('PlansSubscriptionChanges.ownerId', '=', ownerId)
      .selectAll()
      .execute()

    return plansSubscriptionChanges
  }

  private async getScheduledExpirationDate(subscription: { frequency: string; createdAt: Date }) {
    let scheduledExpirationDate = new Date()

    if (subscription.frequency === 'monthly') {
      scheduledExpirationDate = addMonths(subscription.createdAt, 1)
    } else if (subscription.frequency === 'quarterly') {
      scheduledExpirationDate = addMonths(subscription.createdAt, 3)
    } else if (subscription.frequency === 'semi-annually') {
      scheduledExpirationDate = addMonths(subscription.createdAt, 6)
    } else if (subscription.frequency === 'yearly') {
      scheduledExpirationDate = addMonths(subscription.createdAt, 12)
    }

    return scheduledExpirationDate
  }

  async cancelOwnerSubscription(dto: PauseOrCancelSubscriptionSchema, ownerId: string) {
    const { scheduledExpirationDate, provider } = await this.getPauseOrCancelDetails(dto, ownerId)

    return await this.db.transaction().execute(async (tx) => {
      await tx
        .insertInto('PlansSubscriptionChanges')
        .values({
          ownerId,
          subscriptionId: dto.subscriptionId,
          status: 'pending',
          type: 'Cancel',
          reason: dto.reason,
          scheduledExpirationDate,
        })
        .execute()

      await this.subscriptionService.cancelSubscriptionById(
        provider,
        dto.subscriptionId,
        dto.reason ?? undefined,
      )

      return { scheduledExpirationDate }
    })
  }

  async pauseOwnerSubscription(dto: PauseOrCancelSubscriptionSchema, ownerId: string) {
    const { scheduledExpirationDate, provider } = await this.getPauseOrCancelDetails(dto, ownerId)

    return await this.db.transaction().execute(async (tx) => {
      await tx
        .insertInto('PlansSubscriptionChanges')
        .values({
          ownerId,
          subscriptionId: dto.subscriptionId,
          status: 'pending',
          type: 'Pause',
          reason: dto.reason,
          scheduledExpirationDate,
        })
        .execute()

      await this.subscriptionService.cancelSubscriptionById(
        provider,
        dto.subscriptionId,
        dto.reason ?? undefined,
      )

      return { scheduledExpirationDate }
    })
  }

  private async getPauseOrCancelDetails(dto: PauseOrCancelSubscriptionSchema, ownerId: string) {
    const [dbGateway, subscriptionDetail] = await Promise.all([
      this.subscriptionService.getSubscriptionById(dto.subscriptionId),
      this.subscriptionService.getSubscriptionDetailsById(dto.subscriptionId),
    ])

    if (!subscriptionDetail || subscriptionDetail.buyerId !== ownerId) {
      throw new Error('Subscription not found')
    }

    const [gateway, scheduledExpirationDate] = await Promise.all([
      this.gatewayService.getGateway(dbGateway.name, dbGateway.gatewayExternalId!),
      this.getScheduledExpirationDate(subscriptionDetail),
    ])

    const provider = await getGatewayProvider(gateway)

    return { scheduledExpirationDate, provider }
  }
}
