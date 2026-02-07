import type {
  HermesEmailDeliveredV1,
  HermesEmailFailedV1,
  HermesEmailOpenedV1,
  HermesTelegramChatStartV1,
  HermesWhatsappChatStartV1,
} from '@clickmax/hermes-events'
import type { CrmKyselyDb } from '@clickmax/models/crm'
import type { HermesKyselyDb } from '@clickmax/models/hermes'
import type { Static } from '@sinclair/typebox'
import type { LeadActivitiesCategoriesSchema } from '../models.js'

export class HermesLeadActivitiesService {
  constructor(
    private crmDb: CrmKyselyDb,
    private hermesDb: HermesKyselyDb,
  ) {}

  private async getFirstMessageContent(messageId: string) {
    const messageContent = await this.hermesDb
      .selectFrom('MessageContents')
      .select(['MessageContents.content'])
      .where('messageId', '=', messageId)
      .orderBy('MessageContents.order', 'asc')
      .executeTakeFirst()

    if (!messageContent) {
      return null
    }

    return messageContent.content
  }

  async registerEmailOpenOrDeliveryOrFailActivity(
    data:
      | Static<typeof HermesEmailDeliveredV1>
      | Static<typeof HermesEmailFailedV1>
      | Static<typeof HermesEmailOpenedV1>,
    name: string,
    category: LeadActivitiesCategoriesSchema,
    eventName: string,
  ) {
    const content = await this.getFirstMessageContent(data.messageId)

    await this.crmDb
      .insertInto('LeadActivity')
      .values({
        category,
        eventName,
        name,
        aggregateId: data.messageInstanceId,
        leadId: data.leadId,
        meta: {
          ...data,
          messageContent: content,
        },
      })
      .execute()
  }

  async registerWhatsappOrTelegramChatStartActivity(
    data: Static<typeof HermesWhatsappChatStartV1> | Static<typeof HermesTelegramChatStartV1>,
    name: string,
    category: LeadActivitiesCategoriesSchema,
    eventName: string,
  ) {
    await this.crmDb
      .insertInto('LeadActivity')
      .values({
        category,
        eventName,
        name,
        leadId: data.leadId,
        meta: { ...data },
      })
      .execute()
  }
}
