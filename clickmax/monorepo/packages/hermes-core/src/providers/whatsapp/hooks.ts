import type { CrmKyselyDb } from '@clickmax/models/crm'
import type { HermesKyselyDb } from '@clickmax/models/hermes'
import urlJoin from 'url-join'
import type { HermesEventDispatcher } from '../../events/dispatcher.js'
import type { ConfigurationSchema, MessageService } from '../../index.js'
import { phoneToE164 } from '../../util/phone.js'
import type { HermesLogger } from '../../util/types.js'
import { isHttps } from '../../util/webhooks.js'
import type {
  ZApiConnectedWebhookBodySchema,
  ZApiMessageReceivedWebhookBodySchema,
  ZApiMessageStatusWebhookBodySchema,
} from './models.js'
import { disconnectZApiInstance, setZApiWebhook } from './zapi.js'

export class WhatsappHooks {
  static readonly whatsAppConnected = '/webhooks/whatsapp/connected'
  static readonly whatsAppDisconnected = '/webhooks/whatsapp/disconnected'
  static readonly whatsAppMessageStatus = '/webhooks/whatsapp/message-status'
  static readonly whatsAppMessageReceived = '/webhooks/whatsapp/message-received'

  static readonly zapiHookGroups = [
    {
      mode: 'post',
      zapiUrl: '/update-webhook-disconnected',
      clickmaxUrl: this.whatsAppDisconnected,
    },
    {
      mode: 'post',
      zapiUrl: '/update-webhook-message-status',
      clickmaxUrl: this.whatsAppMessageStatus,
    },
    {
      mode: 'post',
      zapiUrl: '/update-webhook-received',
      clickmaxUrl: this.whatsAppMessageReceived,
    },
    {
      mode: 'pre',
      zapiUrl: '/update-webhook-connected',
      clickmaxUrl: this.whatsAppConnected,
    },
  ] as const

  static readonly zapiStatusFieldMap = {
    SENT: 'sentAt',
    RECEIVED: 'deliveredAt',
    READ: 'visualizedAt',
  } as const

  constructor(
    private readonly config: ConfigurationSchema,
    private readonly dispatcher: HermesEventDispatcher,
    private readonly hermesDb: HermesKyselyDb,
    private readonly crmDb: CrmKyselyDb,
    private readonly messageService: MessageService,
  ) {}

  /**
   * Cria uma nova allocation para uma instância conectada.
   * Chamado pela Z-Api quando o um numero se conecta a uma instância.
   */
  async handleConnected(
    data: ZApiConnectedWebhookBodySchema,
    ownerId: string,
    log: HermesLogger | null,
    dispatcher: HermesEventDispatcher | null,
    baseUrl: string | false = this.config.VITE_HERMES_API_BASE_URL,
  ) {
    data.phone = phoneToE164(data.phone) || data.phone

    const [instance, alreadyAllocated] = await Promise.all([
      this.hermesDb
        .selectFrom('WhatsAppInstances')
        .select(['id', 'credentials', 'instanceZid'])
        .where('instanceZid', '=', data.instanceId)
        .where('finalizedAt', 'is', null)
        .executeTakeFirstOrThrow(),

      this.hermesDb
        .selectFrom('WhatsAppInstanceAllocations')
        .select(['id', 'instanceId'])
        .where('ownerId', '=', ownerId)
        .where('phoneNumber', '=', data.phone)
        .where('finalizedAt', 'is', null)
        .executeTakeFirst(),
    ])

    // Caso já tenhamos uma alocação para esse número, desconectamos esta instância
    // e fingimos que nada aconteceu, pois isso acontece assincronamente do usuário
    // e não tem como passar o feedback, coisa que não tem problema uma vez que esse
    // número já está conectado e foi apenas um engano do usuário
    if (alreadyAllocated) {
      // O evento de connect é chamado por mais razões do que o próprio connect
      // no whatsapp, logo precisamos validar se existe uma alocação para esse número
      // pertencente a uma instancia da zapi DIFERENTE da com esse Zid
      if (alreadyAllocated.instanceId !== instance.id) {
        log?.warn(data, 'Detected repeated instance allocation for the same number')
        await disconnectZApiInstance(instance, log)
      }

      return false
    }

    const allocation = await this.hermesDb
      .insertInto('WhatsAppInstanceAllocations')
      .values({ instanceId: instance.id, ownerId: ownerId, phoneNumber: data.phone })
      .returning(['id', 'phoneNumber', 'ownerId'])
      .executeTakeFirstOrThrow()

    if (isHttps(baseUrl)) {
      // Manda em sequencia pois a Z-Api buga se for paralelamente
      for (const hook of WhatsappHooks.zapiHookGroups) {
        if (hook.mode === 'post') {
          await setZApiWebhook(
            instance,
            hook.zapiUrl,
            urlJoin(baseUrl, hook.clickmaxUrl, encodeURIComponent(allocation.id)),
            log,
          )
        }
      }
    }

    await dispatcher?.dispatch(
      'hermes.whatsapp.instance.connected.v1',
      {
        ownerId: allocation.ownerId,
        allocationId: allocation.id,
        phoneNumber: allocation.phoneNumber,
      },
      {
        logger: log,
        mode: 'realtime',
      },
    )

    return true
  }

  /**
   * Remove a allocation de uma instância conectada.
   * Chamado pela Z-Api quando o um numero se desconecta de uma instância.
   */
  async handleDisconnected(
    instanceAllocationId: string,
    log: HermesLogger | null,
    dispatcher: HermesEventDispatcher | null,
    baseUrl: string | false = this.config.VITE_HERMES_API_BASE_URL,
  ) {
    const allocation = await this.hermesDb
      .updateTable('WhatsAppInstanceAllocations')
      .where('id', '=', instanceAllocationId)
      .returning(['instanceId', 'phoneNumber', 'id'])
      .set('finalizedAt', new Date())
      .executeTakeFirstOrThrow()

    const instance = await this.hermesDb
      .selectFrom('WhatsAppInstances')
      .select(['id', 'credentials', 'instanceZid', 'ownerId'])
      .where('id', '=', allocation.instanceId)
      .where('finalizedAt', 'is', null)
      .executeTakeFirstOrThrow()

    // Limpa os webhooks da Z-Api para evitar problemas
    if (isHttps(baseUrl)) {
      // Manda em sequencia pois a Z-Api buga se for paralelamente
      for (const hook of WhatsappHooks.zapiHookGroups) {
        await setZApiWebhook(instance, hook.zapiUrl, '', log)
      }
    }

    await dispatcher?.dispatch(
      'hermes.whatsapp.instance.disconnected.v1',
      {
        ownerId: instance.ownerId,
        allocationId: allocation.id,
        phoneNumber: allocation.phoneNumber,
      },
      {
        logger: log,
        mode: 'realtime',
      },
    )

    return true
  }

  /**
   * Chamado pela Z-Api quando o status de uma mensagem é alterado.
   */
  async handleMessageStatus(data: ZApiMessageStatusWebhookBodySchema) {
    // Eventos nao usados
    if (data.status === 'PLAYED' || data.status === 'READ-SELF') {
      return false
    }

    // atualizamos o status da mensagem de acordo com o evento recebido
    await this.hermesDb
      .updateTable('MessageInstances')
      .where('lastContentSentId', 'in', data.ids)
      .set(WhatsappHooks.zapiStatusFieldMap[data.status], new Date(data.momment))
      .execute()

    return true
  }

  /**
   * Chamado pela Z-Api quando uma mensagem é recebida.
   */
  async handleMessageReceived(
    data: ZApiMessageReceivedWebhookBodySchema,
    instanceAllocationId: string,
    log: HermesLogger | null,
  ) {
    data.phone = phoneToE164(data.phone) || data.phone

    // Formatos não aceitos
    if (
      // Outros formatos
      (!data.text && !data.buttonReply) ||
      // Mensagem editada
      data.isEdit ||
      // Mensagem de grupo
      data.isGroup ||
      // Mensagem de newsletter
      data.isNewsletter
    ) {
      return false
    }

    // caso for um webhook de botão clicado executo e encerro o fluxo
    // para nao executar a regra de mensagem recebida
    if (data.buttonReply) {
      await this.messageService.clickButtonLink(data.buttonReply.buttonId)
    }

    const lastMessage = await this.hermesDb
      .selectFrom('MessageInstances')
      .innerJoin('Messages', 'Messages.id', 'MessageInstances.messageId')
      .leftJoin('MessageContents', (eb) =>
        eb
          .onRef('MessageContents.messageId', '=', 'Messages.id')
          .on('MessageContents.format', '=', 'button'),
      )
      .select([
        'MessageInstances.replyWebhook',
        'MessageInstances.webhookReplied',
        'MessageInstances.id',
        'Messages.ownerId',
        'MessageContents.format as contentFormat',
      ])
      .where('channel', '=', data.phone)
      .where('Messages.whatsappInstanceAllocationId', '=', instanceAllocationId)
      // busca a primeira mensagem com reply webhook que não foi respondido ainda
      // dessa forma, conseguimos garantir que os webhooks de resposta são chamados
      // na ordem correta, pois o humano costuma responder primeiro a mensagem mais antiga
      .where('replyWebhook', 'is not', null)
      .where('webhookReplied', '=', false)
      .orderBy('queuedAt', 'asc')
      .executeTakeFirst()

    // No existe mensagem para responder, logo tratamos como um chat start
    if (!lastMessage) {
      await this.#handleChatStart(data, instanceAllocationId, log)
      return true
    }

    if (
      // Mensagem de botão
      (lastMessage.contentFormat === 'button' && data.buttonReply) ||
      // Mensagem de texto, video e outros
      (lastMessage.contentFormat !== 'button' && data.text)
    ) {
      await this.messageService.callReplyWebhook(
        lastMessage.id,
        lastMessage.replyWebhook!,
        data.text?.message || null,
        data.buttonReply?.buttonId || null,
        lastMessage.ownerId,
        log,
      )

      return true
    }

    // Formato não suportado
    return false
  }

  async #handleChatStart(
    data: ZApiMessageReceivedWebhookBodySchema,
    instanceAllocationId: string,
    log: HermesLogger | null,
  ) {
    const instance = await this.hermesDb
      .selectFrom('WhatsAppInstances')
      .select('ownerId')
      .where('instanceZid', '=', data.instanceId)
      .where('finalizedAt', 'is', null)
      .executeTakeFirstOrThrow()

    if (instance.ownerId === null) {
      return false
    }

    // busca por um lead com o mesmo telefone
    let lead = await this.crmDb
      .selectFrom('Leads')
      .select(['id', 'telephone'])
      .where('telephone', '=', data.phone)
      .where('ownerId', '=', instance.ownerId)
      .executeTakeFirst()

    if (lead) {
      // Atualiza o telegramId caso seja diferente
      if (lead.telephone !== data.phone) {
        await this.crmDb
          .updateTable('Leads')
          .where('id', '=', lead.id)
          .where('ownerId', '=', instance.ownerId)
          .set('telephone', data.phone)
          .execute()
      }
    } else {
      lead = await this.crmDb
        .insertInto('Leads')
        .returning(['id', 'telephone'])
        .values({ ownerId: instance.ownerId, telephone: data.phone })
        .executeTakeFirstOrThrow()
    }

    void this.dispatcher.dispatch(
      'hermes.whatsapp.chat.start.v1',
      {
        telephone: data.phone,
        instanceAllocationId,
        leadId: lead.id,
      },
      { logger: log, mode: 'realtime' },
    )

    return true
  }
}
