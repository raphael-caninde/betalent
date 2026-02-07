import { EVENT_NAME_TRANSLATIONS } from '@clickmax/crm-events'
import type { ApiKyselyDb } from '@clickmax/models/api'
import type { CrmKyselyDb } from '@clickmax/models/crm'
import type { HermesKyselyDb } from '@clickmax/models/hermes'
import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import type { FastifyInstance } from 'fastify'
import { definedInProd } from '../util/assert.js'
import type { RegisteredLeadActivitySchema } from './models.js'
import { CrmLeadActivitiesService } from './services/services.crm.js'
import { HermesLeadActivitiesService } from './services/services.hermes.js'
import { PaymentsLeadActivitiesService } from './services/services.payments.js'

export class LeadActivitiesService {
  public hermes: HermesLeadActivitiesService
  public crm: CrmLeadActivitiesService
  public payments: PaymentsLeadActivitiesService

  constructor(
    protected crmDb: CrmKyselyDb,
    protected apiDb: ApiKyselyDb,
    protected hermesDb: HermesKyselyDb,
    protected paymentsDb: PaymentsKyselyDb,
    protected productsDb: ProductsKyselyDb,
    protected s3 = definedInProd<FastifyInstance['s3']>('s3'),
  ) {
    this.hermes = new HermesLeadActivitiesService(crmDb, hermesDb)
    this.crm = new CrmLeadActivitiesService(apiDb, crmDb)
    this.payments = new PaymentsLeadActivitiesService(crmDb, paymentsDb)
  }

  async listActivitiesByLeadId(leadId: string, ownerId: string) {
    return this.crmDb
      .selectFrom(['LeadActivity', 'Leads'])
      .selectAll('LeadActivity')
      .where('Leads.ownerId', '=', ownerId)
      .where('Leads.id', '=', leadId)
      .whereRef('LeadActivity.leadId', '=', 'Leads.id')
      .orderBy('createdAt', 'desc')
      .$castTo<RegisteredLeadActivitySchema>()
      .execute()
  }

  async listActivitiesWithEntitiesByLeadId(leadId: string, ownerId: string) {
    const [lead, activities] = await Promise.all([
      this.crmDb
        .selectFrom('Leads')
        .select(['id', 'name', 'email', 'telephone', 'pageId'])
        .where('id', '=', leadId)
        .where('ownerId', '=', ownerId)
        .executeTakeFirst(),

      this.crmDb
        .selectFrom(['LeadActivity', 'Leads'])
        .selectAll('LeadActivity')
        .where('Leads.ownerId', '=', ownerId)
        .where('Leads.id', '=', leadId)
        .whereRef('LeadActivity.leadId', '=', 'Leads.id')
        .orderBy('createdAt', 'desc')
        .$castTo<RegisteredLeadActivitySchema>()
        .execute(),
    ])

    if (!lead) return []

    const enriched = await Promise.all(
      activities.map(async (activity) => {
        const meta = activity.meta || {}

        const [
          offer,
          product,
          tag,
          buyer,
          transaction,
          message,
          telegram,
          whatsapp,
          pageWithFunnel,
          tracking,
        ] = await Promise.all([
          'offerId' in meta
            ? this.productsDb
                .selectFrom('Offers')
                .selectAll()
                .where('id', '=', meta.offerId as string)
                .executeTakeFirst()
            : undefined,

          'productId' in meta
            ? this.productsDb
                .selectFrom('Products')
                .selectAll()
                .where('id', '=', meta.productId as string)
                .executeTakeFirst()
            : undefined,

          'tagId' in meta
            ? this.crmDb
                .selectFrom('Tags')
                .selectAll()
                .where('id', '=', meta.tagId as string)
                .executeTakeFirst()
            : undefined,

          'buyerId' in meta
            ? this.paymentsDb
                .selectFrom('Buyers')
                .selectAll()
                .where('id', '=', meta.buyerId as string)
                .executeTakeFirst()
            : undefined,

          'transactionId' in meta
            ? this.paymentsDb
                .selectFrom('Transactions')
                .selectAll()
                .where('id', '=', meta.transactionId as string)
                .executeTakeFirst()
            : undefined,

          'messageId' in meta
            ? this.hermesDb
                .selectFrom('Messages')
                .leftJoin(
                  'EmailSenderSignatures',
                  'EmailSenderSignatures.id',
                  'Messages.emailSenderSignatureId',
                )
                .select([
                  'Messages.name',
                  'Messages.mode',
                  'Messages.platform',
                  'Messages.service',
                  'Messages.id as messageId',
                  'Messages.emailSubject',
                  'EmailSenderSignatures.emailAddress as senderEmailAddress',
                  'EmailSenderSignatures.name as senderName',
                ])
                .where('Messages.id', '=', meta.messageId as string)
                .executeTakeFirst()
            : undefined,

          'telegramBotId' in meta
            ? this.hermesDb
                .selectFrom('TelegramBot')
                .select(['id', 'username'])
                .where('id', '=', meta.telegramBotId as string)
                .executeTakeFirst()
            : undefined,

          'instanceAllocationId' in meta
            ? this.hermesDb
                .selectFrom('WhatsAppInstanceAllocations')
                .select(['id', 'phoneNumber'])
                .where('id', '=', meta.instanceAllocationId as string)
                .executeTakeFirst()
            : undefined,

          'pageId' in meta
            ? this.apiDb
                .selectFrom('Pages')
                .innerJoin('Funnels', 'Funnels.id', 'Pages.funnelId')
                .select([
                  'Pages.id as pageId',
                  'Pages.name as pageName',
                  'Pages.projectId as pageProjectId',
                  'Funnels.id as funnelId',
                  'Funnels.name as funnelName',
                  'Funnels.projectId as funnelProjectId',
                ])
                .where('Pages.id', '=', lead.pageId)
                .executeTakeFirst()
            : undefined,

          'pageId' in meta
            ? this.paymentsDb
                .selectFrom('Trackings')
                .selectAll()
                .where('Trackings.pageId', '=', meta.pageId!)
                .orderBy('createdAt', 'desc')
                .executeTakeFirst()
            : undefined,
        ])

        const page = pageWithFunnel?.pageId
          ? {
              id: pageWithFunnel.pageId,
              name: pageWithFunnel?.pageName,
              funnelId: pageWithFunnel?.funnelId,
              projectId: pageWithFunnel?.pageProjectId,
              imageUrl: this.s3?.projects.getUrl([
                pageWithFunnel.pageProjectId!,
                pageWithFunnel.pageId,
                'thumbnail.png',
              ]),
            }
          : null

        const funnel = pageWithFunnel
          ? {
              id: pageWithFunnel.funnelId,
              name: pageWithFunnel?.funnelName,
              projectId: pageWithFunnel?.funnelProjectId,
              imageUrl: this.s3?.projects.getUrl([
                pageWithFunnel.funnelProjectId!,
                pageWithFunnel.funnelId,
                'thumbnail.png',
              ]),
            }
          : null

        let isOrderBump = false
        if ('orderBumps' in meta && Array.isArray(meta.orderBumps)) {
          isOrderBump = meta.orderBumps.includes(offer?.id ?? '') || false
        }

        return {
          ...activity,
          offer: offer
            ? {
                ...offer,
                imageUrl: this.s3?.projects?.getUrl([
                  offer.ownerId,
                  'offers',
                  offer.id,
                  'thumbnail',
                ]),
              }
            : undefined,
          isOrderBump,
          product,
          tag,
          buyer,
          transaction,
          lead,
          funnel,
          page,
          message,
          telegram,
          whatsapp,
          tracking,
          // TODO: Refactor to move event name translation to the frontend.
          // The backend currently uses EVENT_NAME_TRANSLATIONS as a temporary solution
          // to provide translated event names. In the future, the frontend should handle
          // all event name translations to simplify backend logic and improve flexibility.
          translatedEventName: EVENT_NAME_TRANSLATIONS[activity.eventName] ?? activity.eventName,
        }
      }),
    )

    return enriched
  }
}
