import type { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import type { HermesKyselyDb } from '@clickmax/models/hermes'
import type { FastifyBaseLogger } from 'fastify'
import type { CreateWebhookRequest } from 'postmark/dist/client/models/index.js'
import type { HermesEventDispatcher } from '../../events/dispatcher.js'
import { setEmailFailedStatus } from '../../util/included-in-email-failed-status.js'
import type { HermesLogger } from '../../util/types.js'
import type {
  EmailBounceWebhookBodySchema,
  EmailClickWebhookBodySchema,
  EmailDeliveryWebhookBodySchema,
  EmailOpenWebhookBodySchema,
  EmailSpamComplaintWebhookBodySchema,
  EmailSubscriptionChangeWebhookBodySchema,
} from './models.js'

export class EmailHooks {
  static readonly emailBounce = '/webhooks/email/bounce'
  static readonly emailDelivery = '/webhooks/email/delivery'
  static readonly emailOpen = '/webhooks/email/open'
  static readonly emailClick = '/webhooks/email/click'
  static readonly emailSpamComplaint = '/webhooks/email/spam-complaint'

  static readonly postmarkWebhooks: CreateWebhookRequest[] = [
    {
      Url: EmailHooks.emailBounce,
      Triggers: {
        Bounce: {
          Enabled: true,
          IncludeContent: true,
        },
      },
    },
    {
      Url: EmailHooks.emailDelivery,
      Triggers: {
        Delivery: {
          Enabled: true,
        },
      },
    },
    {
      Url: EmailHooks.emailOpen,
      Triggers: {
        Open: {
          Enabled: true,
          PostFirstOpenOnly: true,
        },
      },
    },
    {
      Url: EmailHooks.emailClick,
      Triggers: {
        Click: {
          Enabled: true,
        },
      },
    },
  ]

  constructor(
    private readonly hermesDb: HermesKyselyDb,
    private readonly clickmaxDb: ClickmaxKyselyDb,
    private readonly dispatcher: HermesEventDispatcher,
  ) {}

  async handleSpamComplaintEmailEvent(
    data: EmailSpamComplaintWebhookBodySchema,
    log: HermesLogger | null,
  ) {
    await this.hermesDb
      .updateTable('MessageInstances')
      .where('MessageInstances.lastContentSentId', '=', data.MessageID)
      .set({
        failedAt: data.BouncedAt,
        error: data.Type,
        status: 'failed',
      })
      .execute()

    const messageInstance = await this.hermesDb
      .selectFrom('MessageInstances')
      .where('MessageInstances.lastContentSentId', '=', data.MessageID)
      .leftJoin('Messages', 'MessageInstances.messageId', 'Messages.id')
      .select([
        'Messages.ownerId',
        'MessageInstances.id',
        'MessageInstances.leadId',
        'MessageInstances.messageId',
      ])
      .executeTakeFirstOrThrow()

    void this.dispatcher.dispatch(
      'hermes.email.failed.v1',
      {
        leadId: messageInstance.leadId,
        messageId: messageInstance.messageId,
        messageInstanceId: messageInstance.id,
        ownerId: messageInstance.ownerId,
        reason: 'SpamComplaint',
      },
      {
        logger: log,
        mode: 'realtime',
      },
    )

    log?.error(data, 'Email Spam Complaint')
  }

  async handleSubscriptionChangeEmailEvent(
    data: EmailSubscriptionChangeWebhookBodySchema,
    log: HermesLogger | null,
  ) {
    log?.fatal(data, 'Email Subscription Change')
  }

  async handleBounceEmailEvent(data: EmailBounceWebhookBodySchema, log: HermesLogger | null) {
    await this.hermesDb
      .updateTable('MessageInstances')
      .where('MessageInstances.lastContentSentId', '=', data.MessageID)
      .set({
        failedAt: data.BouncedAt,
        error: data.Type,
        emailFailedStatus: setEmailFailedStatus(data.Type),
        status: 'failed',
      })
      .execute()

    const messageInstance = await this.hermesDb
      .selectFrom('MessageInstances')
      .where('MessageInstances.lastContentSentId', '=', data.MessageID)
      .leftJoin('Messages', 'MessageInstances.messageId', 'Messages.id')
      .select([
        'Messages.ownerId',
        'MessageInstances.id',
        'MessageInstances.leadId',
        'MessageInstances.messageId',
      ])
      .executeTakeFirstOrThrow()

    void this.dispatcher.dispatch(
      'hermes.email.failed.v1',
      {
        leadId: messageInstance.leadId,
        messageId: messageInstance.messageId,
        messageInstanceId: messageInstance.id,
        ownerId: messageInstance.ownerId,
        reason: 'Bounce',
      },
      {
        logger: log,
        mode: 'realtime',
      },
    )

    log?.error(data, 'Email Bounced')
  }

  /**
   * Existe um cenário em que por qualquer N motivo o sistema está fora do ar
   * e `handleDeliveryEmailEvent` não é chamado no tempo correto.
   * Momentos depois, 'handleOpenEmailEvent' é chamado e atualiza o status da mensagem para 'visualized'.
   *
   * Momentos depois, quando o postmark faz o RETRY, handleDeliveryEmailEvent vai ser chamado novamente
   * sobre escrevendo o status da mensagem para 'delivered' (O que não deve ser o comportamento correto).
   *
   * Só atualiza o status da mensagem para 'delivered' se a mensagem ainda não foi visualizada.
   */
  async handleDeliveryEmailEvent(
    data: EmailDeliveryWebhookBodySchema,
    log: FastifyBaseLogger | null,
  ) {
    const messageInstance = await this.hermesDb
      .selectFrom('MessageInstances')
      .where('MessageInstances.lastContentSentId', '=', data.MessageID)
      .leftJoin('Messages', 'MessageInstances.messageId', 'Messages.id')
      .select([
        'status',
        'Messages.ownerId',
        'MessageInstances.id',
        'MessageInstances.leadId',
        'MessageInstances.messageId',
      ])
      .executeTakeFirstOrThrow()

    // Webhook chegou atrasado
    if (messageInstance.status === 'visualized') {
      return
    }

    await this.hermesDb
      .updateTable('MessageInstances')
      .where('id', '=', messageInstance.id)
      .set({
        deliveredAt: new Date(),
        status: 'delivered',
      })
      .execute()

    void this.dispatcher.dispatch(
      'hermes.email.delivered.v1',
      {
        leadId: messageInstance.leadId,
        messageId: messageInstance.messageId,
        messageInstanceId: messageInstance.id,
        ownerId: messageInstance.ownerId,
      },
      {
        logger: log,
        mode: 'realtime',
      },
    )
  }

  async handleOpenEmailEvent(data: EmailOpenWebhookBodySchema, log: FastifyBaseLogger | null) {
    const messageInstance = await this.hermesDb
      .selectFrom('MessageInstances')
      .where('MessageInstances.lastContentSentId', '=', data.MessageID)
      .leftJoin('Messages', 'MessageInstances.messageId', 'Messages.id')
      .select([
        'status',
        'Messages.ownerId',
        'MessageInstances.id',
        'MessageInstances.leadId',
        'MessageInstances.messageId',
      ])
      .executeTakeFirstOrThrow()

    await this.hermesDb
      .updateTable('MessageInstances')
      .where('id', '=', messageInstance.id)
      .set({
        visualizedAt: new Date(data.ReceivedAt),
        status: 'visualized',
      })
      .execute()

    void this.dispatcher.dispatch(
      'hermes.email.opened.v1',
      {
        leadId: messageInstance.leadId,
        messageId: messageInstance.messageId,
        messageInstanceId: messageInstance.id,
        ownerId: messageInstance.ownerId,
      },
      {
        logger: log,
        mode: 'realtime',
      },
    )
  }

  async handleClickEmailEvent(data: EmailClickWebhookBodySchema) {
    await this.clickmaxDb
      .updateTable('hermes.MessageInstances')
      .where('hermes.MessageInstances.lastContentSentId', '=', data.MessageID)
      .set({
        clickedAt: new Date(data.ReceivedAt),
        status: 'visualized',
      })
      .execute()
  }
}
