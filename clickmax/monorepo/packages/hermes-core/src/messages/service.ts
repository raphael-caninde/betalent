import { randomUUID } from 'node:crypto'
import { paginate, paginateToLimitOffset } from '@clickmax/models/base'
import type { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import type { HermesKyselyDb } from '@clickmax/models/hermes'
import { httpErrors } from '@fastify/sensible'
import { sql } from 'kysely'
import { jsonArrayFrom, jsonObjectFrom } from 'kysely/helpers/postgres'
import type { ConfigurationSchema } from '../util/configuration.js'
import { getFileExtension } from '../util/file.js'
import type { HermesLogger } from '../util/types.js'
import { callReplyWebhook } from '../util/webhooks.js'
import { CreateEmailMessageContentsSchema } from './models/email.js'
import type { CreateWhatsappFileMessageContentSchema } from './models/whatsapp.js'
import type {
  CreateMessageSchema,
  CreateMessageWithButtonsSchema,
  EditMessageSchema,
  EditMessageWithContentsSchema,
  GetMessageEngagementResponse,
  ListMessageSchema,
  MessageWithContentsSchema,
  UpsertMessageContentSchema,
} from './models.js'

export class MessageService {
  constructor(
    public readonly hermesDb: HermesKyselyDb,
    public readonly clickmaxDb: ClickmaxKyselyDb,
    private readonly config: ConfigurationSchema,
  ) {}

  async isValidMessageToSend(message: MessageWithContentsSchema): Promise<true> {
    if (message.contents.length === 0) {
      throw httpErrors.preconditionRequired('Message must have at least one content')
    }

    switch (message.platform) {
      case 'whatsapp': {
        if (!message.whatsappInstanceAllocationId) {
          throw httpErrors.preconditionRequired('Message must have a whatsapp instance allocation')
        }

        const allocation = await this.clickmaxDb
          .selectFrom('hermes.WhatsAppInstanceAllocations')
          .where('id', '=', message.whatsappInstanceAllocationId)
          .select('finalizedAt')
          .executeTakeFirstOrThrow()

        if (allocation.finalizedAt) {
          throw httpErrors.preconditionRequired('Whatsapp instance allocation is finalized')
        }

        return true
      }

      case 'telegram': {
        if (!message.telegramBotId) {
          throw httpErrors.preconditionRequired('Message must have a telegram bot')
        }

        return true
      }

      case 'email': {
        if (!message.emailStreamType || !message.emailSenderSignatureId || !message.emailSubject) {
          throw httpErrors.preconditionRequired(
            'Message must have email streamId, signatureId and subject',
          )
        }

        let attachmentCount = 0

        for (const content of message.contents) {
          if (content.format === 'attachment') {
            attachmentCount++

            // caso o conteúdo seja um anexo, ele deve ter um nome de arquivo
            if (!content.fileName) {
              throw httpErrors.preconditionRequired('Attachment must have a file name')
            }
          }

          // O conteúdo é um formato válido para email
          if (
            !CreateEmailMessageContentsSchema.properties.format.anyOf.find(
              (x) => x.const === content.format,
            )
          ) {
            throw httpErrors.preconditionRequired('Invalid content format')
          }
        }

        // Permite N anexos e um conteúdo principal
        if (attachmentCount + 1 !== message.contents.length) {
          throw httpErrors.preconditionRequired(
            'Message must have one main content and any attachments',
          )
        }

        return true
      }
    }
  }

  async createMessage(
    { contents, ...dto }: CreateMessageSchema,
    ownerId: string,
  ): Promise<MessageWithContentsSchema> {
    const message = await this.clickmaxDb
      .insertInto('hermes.Messages')
      .values({ ...dto, ownerId })
      .returningAll()
      .executeTakeFirstOrThrow()

    const messageContentWithId = []

    for (const content of contents) {
      if (content.format === 'file') {
        const file = content as CreateWhatsappFileMessageContentSchema
        file.fileExtension = getFileExtension(file.fileExtension)
      }
      // para nao perder a ref de qual botão pertence a qual conteúdo,
      // geramos o id do content manualmente e o passamos para o botão
      messageContentWithId.push({
        ...content,
        id: randomUUID(),
      })
    }

    const createdContents = await this.clickmaxDb
      .insertInto('hermes.MessageContents')
      .values(
        // Usa a order do index caso não foi especificado (email)
        messageContentWithId.map((content, index) => ({
          order: index,
          ...content,
          messageId: message.id,
          id: content.id,
          buttons: undefined,
        })),
      )
      .returningAll()
      .execute()

    const buttonsContents = messageContentWithId.filter(
      (c) => c.format === 'button',
    ) as (CreateMessageWithButtonsSchema & { id: string })[]

    if (buttonsContents.length) {
      await this.clickmaxDb
        .insertInto('hermes.ButtonLink')
        .values(
          buttonsContents.flatMap((content) => {
            return content.buttons.map((b) => {
              return {
                id: b.id,
                label: b.label,
                browserUrl: b.browserUrl,
                contentId: content.id,
              }
            })
          }),
        )
        .execute()
    }

    return {
      ...message,
      contents: createdContents,
    }
  }

  async listMessages(dto: ListMessageSchema, ownerId: string) {
    const { limit, offset } = paginateToLimitOffset(dto)

    const baseQuery = this.clickmaxDb
      .selectFrom('hermes.Messages')
      .where('ownerId', '=', ownerId)
      .$if(!!dto.name, (eb) => eb.where('name', 'ilike', `%${dto.name}%`))
      .$if(!!dto.platform, (query) => query.where('platform', '=', dto.platform!))
      .$if(!!dto.mode, (query) => query.where('mode', '=', dto.mode!))
      .$if(!!dto.service, (query) => query.where('service', '=', dto.service!))

    const [tableCount, messages] = await Promise.all([
      baseQuery.select((s) => s.fn.countAll<number>().as('count')).executeTakeFirstOrThrow(),

      baseQuery
        .selectAll()
        .select((eb) => [
          jsonArrayFrom(
            eb
              .selectFrom('hermes.MessageContents')
              .selectAll()
              .whereRef('hermes.Messages.id', '=', 'hermes.MessageContents.messageId')
              .orderBy('hermes.MessageContents.order'),
          ).as('contents'),
          jsonObjectFrom(
            eb
              .selectFrom('hermes.MessageInstances')
              .select((eb) => [
                eb.fn
                  .count('id')
                  .filterWhere('sentAt', 'is not', null)
                  .$castTo<number>()
                  .as('sentCount'),
                eb.fn
                  .count('id')
                  .filterWhere('visualizedAt', 'is not', null)
                  .$castTo<number>()
                  .as('openCount'),
                eb.fn
                  .count('id')
                  .filterWhere('clickedAt', 'is not', null)
                  .$castTo<number>()
                  .as('clickCount'),
                eb.fn
                  .count('id')
                  .filterWhere('emailFailedStatus', 'is not', null)
                  .$castTo<number>()
                  .as('bounceCount'),
                eb.fn.count('id').filterWhere('status', '=', 'queued').as('scheduledCount'),
                sql<string>`
              CASE
                WHEN COUNT(*) FILTER (WHERE status = 'queued') > 0 THEN 'scheduled'
                WHEN COUNT(*) FILTER (WHERE sent_at IS NOT NULL) > 0 THEN 'sent'
                ELSE 'draft'
              END
            `.as('status'),
              ])
              .whereRef('hermes.Messages.id', '=', 'hermes.MessageInstances.messageId'),
          ).as('metrics'),
        ])
        .limit(limit)
        .offset(offset)
        .orderBy(`hermes.Messages.${dto.orderBy}`, dto.orderByMode)
        .execute(),
    ])

    this.hermesDb.fixInnerSnakeCase(messages, 'contents')
    this.hermesDb.fixInnerSnakeCase(messages as unknown as any, 'metrics')

    return paginate(messages, tableCount.count, dto.perPage)
  }

  async getMessageById(messageId: string, ownerId: string) {
    const message = await this.clickmaxDb
      .selectFrom('hermes.Messages')
      .where('id', '=', messageId)
      .where('ownerId', '=', ownerId)
      .select((eb) =>
        jsonArrayFrom(
          eb
            .selectFrom('hermes.MessageContents')
            .selectAll()
            .whereRef('hermes.Messages.id', '=', 'hermes.MessageContents.messageId')
            .orderBy('hermes.MessageContents.order'),
        ).as('contents'),
      )
      .selectAll()
      .executeTakeFirstOrThrow()

    this.clickmaxDb.fixInnerSnakeCase(message, 'contents')

    return message
  }

  async editMessage(messageId: string, dto: EditMessageSchema, ownerId: string) {
    await this.clickmaxDb
      .updateTable('hermes.Messages')
      .set({ ...dto, ownerId })
      .where('id', '=', messageId)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    return true
  }

  async editMessageWithContents(
    messageId: string,
    dto: EditMessageWithContentsSchema,
    ownerId: string,
  ) {
    await this.clickmaxDb
      .updateTable('hermes.Messages')
      .set({ ...dto.message, ownerId })
      .where('id', '=', messageId)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    await this.upsertMessageContents(messageId, dto.contents, ownerId)

    return true
  }

  async upsertMessageContents(messageId: string, dto: UpsertMessageContentSchema, ownerId: string) {
    if (dto.contents.length === 0) {
      throw httpErrors.preconditionRequired('Message must have at least one content')
    }

    // ensure message belongs to the owner
    const message = await this.clickmaxDb
      .selectFrom('hermes.Messages')
      .select(['platform'])
      .where('id', '=', messageId)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    if (message.platform !== dto.platform) {
      throw httpErrors.preconditionRequired('Message platform does not match content type')
    }

    await this.clickmaxDb.transaction().execute(async (trx) => {
      // delete all previous contents
      await trx.deleteFrom('hermes.MessageContents').where('messageId', '=', messageId).execute()

      // cria novos contents
      await trx
        .insertInto('hermes.MessageContents')
        .values(
          dto.contents.map((t) => ({
            ...t,
            messageId,
          })),
        )
        .execute()
    })

    return true
  }

  async cloneMessage(messageId: string, ownerId: string) {
    const { contents, ...originalMessage } = await this.getMessageById(messageId, ownerId)

    return await this.clickmaxDb.transaction().execute(async (trx) => {
      const messageClone = await trx
        .insertInto('hermes.Messages')
        .values({
          ...originalMessage,
          name: `${originalMessage.name} (1)`,
          id: undefined,
          createdAt: undefined,
          lastSentAt: undefined,
          scheduledAt: undefined,
          ownerId,
        })
        .returningAll()
        .executeTakeFirstOrThrow()

      const clonedContents = contents.length
        ? await trx
            .insertInto('hermes.MessageContents')
            .values(
              contents.map((content) => ({
                ...content,
                id: undefined,
                messageId: messageClone.id,
              })),
            )
            .returningAll()
            .execute()
        : []

      return {
        ...messageClone,
        contents: clonedContents,
      }
    })
  }

  async deleteMessage(messageId: string, ownerId: string) {
    await this.clickmaxDb
      .deleteFrom('hermes.Messages')
      .where('id', '=', messageId)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    return true
  }

  /**
   * Clicks the button link and calls the reply webhook
   *
   * @returns the possible browser url for the button link
   */
  async clickAndCallButton(
    buttonLinkId: string,
    messageInstanceId: string,
    log: HermesLogger | null,
  ) {
    const button = await this.clickButtonLink(buttonLinkId)

    const message = await this.clickmaxDb
      .selectFrom('hermes.MessageInstances')
      .innerJoin('hermes.Messages', 'hermes.Messages.id', 'hermes.MessageInstances.messageId')
      .select(['hermes.MessageInstances.replyWebhook', 'hermes.Messages.ownerId'])
      .where('hermes.MessageInstances.id', '=', messageInstanceId)
      .where('webhookReplied', '=', false)
      .executeTakeFirst()

    if (message) {
      await this.callReplyWebhook(
        messageInstanceId,
        message.replyWebhook!,
        null,
        buttonLinkId,
        message.ownerId,
        log,
      )
    }

    return button?.browserUrl
  }

  /**
   * @returns the possible browser url for the button link
   */
  async clickButtonLink(buttonLinkId: string) {
    return await this.clickmaxDb
      .updateTable('hermes.ButtonLink')
      .set('firstClickAt', sql`COALESCE(first_click_at, NOW())`)
      .where('id', '=', buttonLinkId)
      .returning('browserUrl')
      .executeTakeFirst()
  }

  /**
   * Calls the reply webhook and updates the message instance to webhookReplied
   */
  async callReplyWebhook(
    messageInstanceId: string,
    url: string,
    reply: string | null,
    nextTargetKey: string | null,
    ownerId: string,
    log: HermesLogger | null,
  ) {
    callReplyWebhook(url, reply, nextTargetKey, ownerId, this.config, log)

    await this.clickmaxDb
      .updateTable('hermes.MessageInstances')
      .set('webhookReplied', true)
      .where('id', '=', messageInstanceId)
      .execute()
  }

  async getMessageEngagementById(
    messageId: string,
    ownerId: string,
  ): Promise<GetMessageEngagementResponse> {
    const result = await this.clickmaxDb
      // TODO: Colocar bmi em uma materialized view para melhorar performance
      .with('bmi', (eb) =>
        eb
          .selectFrom('hermes.MessageInstances')
          .innerJoin('crm.Leads', 'crm.Leads.id', 'hermes.MessageInstances.leadId')
          .innerJoin('hermes.Messages', 'hermes.Messages.id', 'hermes.MessageInstances.messageId')
          .where('hermes.MessageInstances.messageId', '=', messageId)
          .where('hermes.Messages.ownerId', '=', ownerId)
          .where('crm.Leads.deletedAt', 'is', null)
          .select([
            'hermes.MessageInstances.id',
            'hermes.MessageInstances.sentAt',
            'hermes.MessageInstances.visualizedAt',
            'hermes.MessageInstances.clickedAt',
            'hermes.MessageInstances.emailFailedStatus',
            'crm.Leads.name',
            'crm.Leads.email',
          ]),
      )
      .selectFrom('bmi')
      .select((eb) => [
        // Recipients (enviados)
        jsonArrayFrom(
          eb
            .selectFrom('bmi')
            .select(['name', 'email', 'sentAt', 'clickedAt', 'visualizedAt as openedAt'])
            .where('sentAt', 'is not', null)
            .orderBy('sentAt', 'desc')
            .limit(6),
        ).as('recipientsContacts'),
        eb.fn
          .count<number>('bmi.id')
          .filterWhere('bmi.sentAt', 'is not', null)
          .as('recipientsCount'),

        // Opened (visualizados)
        jsonArrayFrom(
          eb
            .selectFrom('bmi')
            .select(['name', 'email', 'sentAt', 'clickedAt', 'visualizedAt as openedAt'])
            .where('visualizedAt', 'is not', null)
            .orderBy('visualizedAt', 'desc')
            .limit(6),
        ).as('openedContacts'),
        eb.fn
          .count<number>('bmi.id')
          .filterWhere('bmi.visualizedAt', 'is not', null)
          .as('openedCount'),

        // Not opened (enviados mas não visualizados)
        jsonArrayFrom(
          eb
            .selectFrom('bmi')
            .select(['name', 'email', 'sentAt', 'clickedAt', 'visualizedAt as openedAt'])
            .where('sentAt', 'is not', null)
            .where('visualizedAt', 'is', null)
            .orderBy('sentAt', 'desc')
            .limit(6),
        ).as('notOpenedContacts'),
        eb.fn
          .count<number>('bmi.id')
          .filterWhere('bmi.sentAt', 'is not', null)
          .filterWhere('bmi.visualizedAt', 'is', null)
          .as('notOpenedCount'),

        // Clicked (clicados)
        jsonArrayFrom(
          eb
            .selectFrom('bmi')
            .select(['name', 'email', 'sentAt', 'clickedAt', 'visualizedAt as openedAt'])
            .where('clickedAt', 'is not', null)
            .orderBy('clickedAt', 'desc')
            .limit(6),
        ).as('clickedContacts'),
        eb.fn
          .count<number>('bmi.id')
          .filterWhere('bmi.clickedAt', 'is not', null)
          .as('clickedCount'),

        // Not clicked (visualizados mas não clicados)
        jsonArrayFrom(
          eb
            .selectFrom('bmi')
            .select(['name', 'email', 'sentAt', 'clickedAt', 'visualizedAt as openedAt'])
            .where('visualizedAt', 'is not', null)
            .where('clickedAt', 'is', null)
            .orderBy('visualizedAt', 'desc')
            .limit(6),
        ).as('notClickedContacts'),
        eb.fn
          .count<number>('bmi.id')
          .filterWhere('bmi.visualizedAt', 'is not', null)
          .filterWhere('bmi.clickedAt', 'is', null)
          .as('notClickedCount'),

        // Failures (falhas de email)
        jsonArrayFrom(
          eb
            .selectFrom('bmi')
            .select(['name', 'email', 'sentAt', 'clickedAt', 'visualizedAt as openedAt'])
            .where('emailFailedStatus', 'is not', null)
            .orderBy('sentAt', 'desc')
            .limit(6),
        ).as('failuresContacts'),
        eb.fn
          .count<number>('bmi.id')
          .filterWhere('bmi.emailFailedStatus', 'is not', null)
          .as('failuresCount'),
      ])
      .executeTakeFirstOrThrow()

    this.clickmaxDb.fixInnerSnakeCase(result, 'recipientsContacts')
    this.clickmaxDb.fixInnerSnakeCase(result, 'openedContacts')
    this.clickmaxDb.fixInnerSnakeCase(result, 'notOpenedContacts')
    this.clickmaxDb.fixInnerSnakeCase(result, 'clickedContacts')
    this.clickmaxDb.fixInnerSnakeCase(result, 'notClickedContacts')
    this.clickmaxDb.fixInnerSnakeCase(result, 'failuresContacts')

    return {
      total: +result.recipientsCount,
      tabs: {
        recipients: {
          count: +result.recipientsCount,
          contacts: result.recipientsContacts,
        },
        opened: {
          count: +result.openedCount,
          contacts: result.openedContacts,
        },
        notOpened: {
          count: +result.notOpenedCount,
          contacts: result.notOpenedContacts,
        },
        clicked: {
          count: +result.clickedCount,
          contacts: result.clickedContacts,
        },
        notClicked: {
          count: +result.notClickedCount,
          contacts: result.notClickedContacts,
        },
        failures: {
          count: +result.failuresCount,
          contacts: result.failuresContacts,
        },
      },
    }
  }
}
