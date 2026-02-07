import type { HermesSendTemplateEmailV1 } from '@clickmax/hermes-events'
import type { ApiKyselyDb } from '@clickmax/models/api'
import { paginate, paginateToLimitOffset } from '@clickmax/models/base'
import type { EmailStreamType, HermesKyselyDb } from '@clickmax/models/hermes'
import { httpErrors } from '@fastify/sensible'
import type { Static } from '@sinclair/typebox'
import type { FastifyBaseLogger } from 'fastify'
import pm from 'postmark'
import { ServerDeliveryTypes } from 'postmark/dist/client/models/index.js'
import { t } from 'try'
import urlJoin from 'url-join'
import type { ConfigurationSchema } from '../../util/configuration.js'
import { prefixWithEnv } from '../../util/string.js'
import { isHttps } from '../../util/webhooks.js'
import { EmailHooks } from './hooks.js'
import type {
  CreateSenderSignatureRequest,
  DNSPostmarkDomainValuesSchema,
  ListDomainsSchema,
  ListSenderSignatureSchema,
  PreviewEmailMessageSchema,
  RegisterDomainSchema,
} from './models.js'
import { getEmailDomain, getReturnPathDomain, getServerColor, getSubdomains } from './util.js'

export class EmailService {
  readonly postmarkAccountClient: pm.AccountClient

  constructor(
    private readonly config: ConfigurationSchema,
    private readonly hermesDb: HermesKyselyDb,
    private readonly apiDb: ApiKyselyDb,
  ) {
    this.postmarkAccountClient = new pm.AccountClient(this.config.CLICKMAX_POSTMARK_ACCOUNT_TOKEN)
  }

  async #createPostmarkServer(ownerId: string) {
    const owner = await this.apiDb
      .selectFrom('Users')
      .select('email')
      .where('id', '=', ownerId)
      .executeTakeFirstOrThrow()

    const server = await this.postmarkAccountClient.createServer({
      Name: prefixWithEnv(this.config.CLICKMAX_ENV, owner.email),
      DeliveryType: ServerDeliveryTypes.Live,
      Color: getServerColor(this.config.CLICKMAX_ENV),
      SmtpApiActivated: false,
      RawEmailEnabled: false,
      PostFirstOpenOnly: false,
      TrackOpens: true,
    })

    const apiToken = server.ApiTokens?.[0]

    if (!apiToken) {
      throw httpErrors.internalServerError('Postmark server created without ApiTokens')
    }

    return {
      serverId: server.ID,
      serverToken: apiToken,
    }
  }

  async #getPostmarkServerTest() {
    if (this.config.CLICKMAX_ENV !== 'test') {
      throw httpErrors.internalServerError('This method should only be used in test environment.')
    }

    const servers = await this.postmarkAccountClient.getServers({
      name: 'CRM Test Sandbox',
    })

    const server = servers.Servers.find((server) => server.Name === 'CRM Test Sandbox')

    if (!server) {
      throw httpErrors.internalServerError(
        `'CRM Test Sandbox' postmark server could not be found, please create it manually`,
      )
    }

    return {
      serverId: server.ID,
      serverToken: server.ApiTokens[0]!,
    }
  }

  async #createEmailStream(
    serverId: number,
    serverToken: string,
    ownerId: string,
    baseUrl: string = this.config.VITE_HERMES_API_BASE_URL,
  ) {
    const sdk = new pm.ServerClient(serverToken)
    const { MessageStreams } = await sdk.getMessageStreams()

    return await this.hermesDb.transaction().execute(async (trx) => {
      const emailStreams = await trx
        .insertInto('EmailStream')
        .returningAll()
        .values(
          MessageStreams.map((stream) => ({
            serverId,
            serverToken,
            name: stream.Name,
            postmarkId: stream.ID,
            streamType: stream.MessageStreamType.toLowerCase() as EmailStreamType,
            ownerId,
          })),
        )
        .execute()

      if (isHttps(baseUrl)) {
        await Promise.all(
          MessageStreams
            // You cannot create a webhook using an inbound stream.
            .filter((s) => s.MessageStreamType !== 'Inbound')
            .flatMap((messageStream) =>
              EmailHooks.postmarkWebhooks.map((webhook) =>
                sdk.createWebhook({
                  MessageStream: messageStream.ID,
                  Triggers: webhook.Triggers,
                  Url: urlJoin(baseUrl, webhook.Url!),
                }),
              ),
            ),
        )
      }

      return emailStreams
    })
  }

  async #createServerAndEmailStream(ownerId: string, baseUrl?: string) {
    // Postmark não permite deletar servers via API, portanto, para evitar a criação de um novo
    // servidor sempre que um teste é executado, usamos um servidor predefinido para testes.

    const server =
      this.config.CLICKMAX_ENV === 'test'
        ? await this.#getPostmarkServerTest()
        : await this.#createPostmarkServer(ownerId)

    const emailStreams = await this.hermesDb
      .selectFrom('EmailStream')
      .selectAll()
      .where('ownerId', '=', ownerId)
      .where('serverId', '=', server.serverId)
      .execute()

    if (emailStreams.length) {
      return emailStreams
    }

    const createdEmailStream = await this.#createEmailStream(
      server.serverId,
      server.serverToken,
      ownerId,
      baseUrl,
    )

    return createdEmailStream
  }

  async listEmailStreamsByOwnerId(ownerId: string, baseUrl?: string) {
    const emailStream = await this.hermesDb
      .selectFrom('EmailStream')
      .selectAll()
      .where('ownerId', '=', ownerId)
      .execute()

    if (emailStream.length) {
      return emailStream
    }

    return this.#createServerAndEmailStream(ownerId, baseUrl)
  }

  async registerPostmarkDomain(
    data: RegisterDomainSchema,
    ownerId: string,
    log: FastifyBaseLogger | null,
  ): Promise<DNSPostmarkDomainValuesSchema> {
    const [domain, postmarkStream] = await Promise.all([
      this.apiDb
        .selectFrom('Domains')
        .select(['name', 'Domains.postmarkDomainId'])
        .where('deletedAt', 'is', null)
        .where('id', '=', data.domainId)
        .where('ownerId', '=', ownerId)
        .executeTakeFirstOrThrow(),
      this.hermesDb
        .selectFrom('EmailStream')
        .select('id')
        .where('ownerId', '=', ownerId)
        .executeTakeFirst(),
    ])

    // Tenha certeza que todos os usuários vão ter as 3 emailStreams
    if (!postmarkStream) {
      await this.#createServerAndEmailStream(ownerId)
    }

    const domainName = getEmailDomain(domain.name)
    const returnPathSubdomain = getReturnPathDomain(domainName)

    if (domain.postmarkDomainId) {
      const postmarkDomain = await this.postmarkAccountClient.getDomain(domain.postmarkDomainId)

      return this.#formatPostmarkDomainDetails(postmarkDomain)
    }

    const postmarkDomain = await t(
      this.postmarkAccountClient.createDomain({
        Name: domainName!,
        ReturnPathDomain: returnPathSubdomain,
      }),
    )

    if (!postmarkDomain.ok) {
      const pmDomainError = postmarkDomain.error as pm.Errors.PostmarkError

      // https://postmarkapp.com/developer/api/overview#error-codes
      // Domain Already Exists Error (512)
      if (pmDomainError.code !== 512) {
        log?.error(pmDomainError, 'Error register Postmark Domain')
        throw httpErrors.internalServerError('Error on register Domain')
      }

      // recuperamos o postmarkId de um domain
      // com o mesmo domainName ou pelo mesmo domainName deletado
      // para reutilizar no postmark

      // caso um domain seja deletado é adicionado '|${domainId}' ao name para evitar conflitos ao recriar
      // https://github.com/Bilhon-Technologies/clickmax/blob/034d938f3b7cdb7832eb5ea1f59cebf1475533b9/api/models/domain.js#L136
      const likeDomainExpression = `%${domainName}|%`

      const likeDomain = await this.apiDb
        .selectFrom('Domains')
        .select(['postmarkDomainId'])
        .where('ownerId', '=', ownerId)
        .where('postmarkDomainId', 'is not', null)
        // Indiferentemente se o domínio foi deletado ou não, podemos ainda ter o sender signature no Postmark
        // .where('deletedAt', 'is', null)
        .where((eb) =>
          eb.or([eb('name', '=', domainName), eb('name', 'like', likeDomainExpression)]),
        )
        .executeTakeFirst()

      if (!likeDomain) {
        throw httpErrors.badRequest(`The domain ${domainName} was already used by another user`)
      }

      await this.apiDb
        .updateTable('Domains')
        .set({ postmarkDomainId: likeDomain.postmarkDomainId })
        .where('id', '=', data.domainId)
        .execute()

      const getDomain = await t(this.postmarkAccountClient.getDomain(likeDomain.postmarkDomainId!))

      if (!getDomain.ok) {
        log?.error(getDomain.error, 'Error on get Postmark Domain Details')
        throw httpErrors.internalServerError('Error on register Domain Try again')
      }

      return this.#formatPostmarkDomainDetails(getDomain.value)
    }

    await this.apiDb
      .updateTable('Domains')
      .set({ postmarkDomainId: postmarkDomain.value.ID })
      .where('id', '=', data.domainId)
      .execute()

    return this.#formatPostmarkDomainDetails(postmarkDomain.value)
  }

  async unregisterPostmarkDomain(domainId: string, ownerId: string) {
    const domain = await this.apiDb
      .selectFrom('Domains')
      .where('deletedAt', 'is', null)
      .select(['postmarkDomainId'])
      .where('id', '=', domainId)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    if (!domain.postmarkDomainId) {
      throw httpErrors.expectationFailed('Domain not registered.')
    }

    await this.apiDb.transaction().execute(async (trx) => {
      await Promise.all([
        // Deleta do postmark
        this.postmarkAccountClient.deleteDomain(domain.postmarkDomainId!),

        // FIXME: https://github.com/bilhon-technologies/clickmax-hermes/issues/166
        this.hermesDb
          .deleteFrom('EmailSenderSignatures')
          .where('ownerId', '=', ownerId)
          .where('postmarkId', '=', domain.postmarkDomainId)
          .execute(),

        // Remove o domínio do banco de dados
        trx
          .updateTable('Domains')
          .where('id', '=', domainId)
          .where('ownerId', '=', ownerId)
          .set({ postmarkDomainId: null, postmarkVerified: false })
          .execute(),
      ])
    })

    return true
  }

  async listPostmarkDomains(dto: ListDomainsSchema, ownerId: string) {
    const { limit, offset } = paginateToLimitOffset(dto)

    const [rawDomains, tableCount] = await Promise.all([
      this.apiDb
        .selectFrom('Domains')
        .where('deletedAt', 'is', null)
        .select(['id', 'name', 'postmarkDomainId', 'postmarkVerified', 'createdAt'])
        .where('ownerId', '=', ownerId)
        .$if(dto.postmarkVerified !== undefined, (s) =>
          s.where('postmarkVerified', '=', dto.postmarkVerified!),
        )
        .limit(limit)
        .offset(offset)
        .orderBy('createdAt', 'desc')
        .execute(),
      this.apiDb
        .selectFrom('Domains')
        .where('deletedAt', 'is', null)
        .where('ownerId', '=', ownerId)
        .$if(dto.postmarkVerified !== undefined, (s) =>
          s.where('postmarkVerified', '=', dto.postmarkVerified!),
        )
        .select((s) => s.fn.countAll<number>().as('count'))
        .executeTakeFirstOrThrow(),
    ])

    // Remove os subdomains para listagem dos dominios de email
    const domains = rawDomains.map((d) => ({
      ...d,
      domainName: getEmailDomain(d.name)!,
    }))

    return paginate(domains, tableCount.count, dto.perPage)
  }

  async getDnsPostmarkDomainValues(domainId: string, ownerId: string) {
    const domain = await this.apiDb
      .selectFrom('Domains')
      .select(['name', 'postmarkDomainId'])
      .where('id', '=', domainId)
      .where('deletedAt', 'is', null)
      .where('postmarkDomainId', 'is not', null)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    const postmarkDomain = await this.postmarkAccountClient.getDomain(domain.postmarkDomainId!)

    return this.#formatPostmarkDomainDetails(postmarkDomain)
  }

  #formatPostmarkDomainDetails(domain: pm.Models.DomainDetails): DNSPostmarkDomainValuesSchema {
    return {
      DomainName: domain.Name,
      DomainId: domain.ID,

      DKIMVerified: domain.DKIMVerified,
      DKIMHost: getSubdomains(domain.DKIMHost || domain.DKIMPendingHost),
      DKIMTextValue: domain.DKIMTextValue || domain.DKIMPendingTextValue,

      ReturnPathDomain: getSubdomains(domain.ReturnPathDomain),
      ReturnPathDomainVerified: domain.ReturnPathDomainVerified,
      ReturnPathDomainCNAMEValue: domain.ReturnPathDomainCNAMEValue,
    }
  }

  async getPostmarkDomainById(domainId: string, ownerId: string) {
    const rawDomain = await this.apiDb
      .selectFrom('Domains')
      .where('deletedAt', 'is', null)
      .select(['id', 'name', 'postmarkDomainId', 'postmarkVerified', 'createdAt'])
      .where('id', '=', domainId)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    return {
      ...rawDomain,
      domainName: getEmailDomain(rawDomain.name)!,
    }
  }

  async verifyDomain(domainId: string, ownerId: string) {
    const domain = await this.apiDb
      .selectFrom('Domains')
      .where('deletedAt', 'is', null)
      .select(['postmarkDomainId', 'Domains.postmarkVerified'])
      .where('id', '=', domainId)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    if (!domain.postmarkDomainId) {
      throw httpErrors.expectationFailed('Domain not registered.')
    }

    if (domain.postmarkVerified) {
      return { dkim: true, returnPath: true }
    }

    const [dkimResponse, returnPathResponse] = await Promise.all([
      this.postmarkAccountClient.verifyDomainDKIM(domain.postmarkDomainId),
      this.postmarkAccountClient.verifyDomainReturnPath(domain.postmarkDomainId),
    ])

    const verified = dkimResponse.DKIMVerified && returnPathResponse.ReturnPathDomainVerified

    if (verified) {
      await this.apiDb
        .updateTable('Domains')
        .set({ postmarkVerified: true })
        .where('id', '=', domainId)
        .execute()
    }

    return {
      dkim: dkimResponse.DKIMVerified,
      returnPath: returnPathResponse.ReturnPathDomainVerified,
    }
  }

  async createSenderSignature(data: CreateSenderSignatureRequest, ownerId: string) {
    const domain = await this.apiDb
      .selectFrom('Domains')
      .where('deletedAt', 'is', null)
      .select(['postmarkVerified', 'name'])
      .where('ownerId', '=', ownerId)
      .where('id', '=', data.domainId)
      .executeTakeFirstOrThrow()

    if (!domain.postmarkVerified || !domain) {
      throw httpErrors.expectationFailed('Domain not verified.')
    }

    const domainName = getEmailDomain(domain.name)!

    if (!data.fromEmail.endsWith(`@${domainName}`)) {
      throw httpErrors.badRequest(`From email must ends with @${domainName}`)
    }

    const signatureDetails = await this.postmarkAccountClient.createSenderSignature({
      FromEmail: data.fromEmail,
      Name: data.name,
      ReplyToEmail: data.replyToEmail,
      ConfirmationPersonalNote:
        'Este email está sendo enviado no nome do Clickmax para confirmar a assinatura de email',
    })

    const signature = await this.hermesDb
      .insertInto('EmailSenderSignatures')
      .returningAll()
      .values({
        emailAddress: signatureDetails.EmailAddress,
        name: signatureDetails.Name,
        domain: domainName,
        postmarkId: signatureDetails.ID,
        confirmed: signatureDetails.Confirmed,
        replyToEmailAddress: signatureDetails.ReplyToEmailAddress,
        ownerId,
      })
      .executeTakeFirstOrThrow()

    return signature
  }

  async deleteSenderSignature(signatureId: string, ownerId: string) {
    await this.hermesDb.transaction().execute(async (trx) => {
      const senderSignature = await trx
        .deleteFrom('EmailSenderSignatures')
        .returning('postmarkId')
        .where('id', '=', signatureId)
        .where('ownerId', '=', ownerId)
        .executeTakeFirstOrThrow()

      await this.postmarkAccountClient.deleteSenderSignature(senderSignature.postmarkId)
    })

    return true
  }

  async listSenderSignatures(dto: ListSenderSignatureSchema, ownerId: string) {
    const { limit, offset } = paginateToLimitOffset(dto)

    const [count, signatures] = await Promise.all([
      this.hermesDb
        .selectFrom('EmailSenderSignatures')
        .select((s) => s.fn.countAll<number>().as('count'))
        .where('ownerId', '=', ownerId)
        .$if(!!dto.domainNames?.length, (qb) => qb.where('domain', 'in', dto.domainNames!))
        .executeTakeFirstOrThrow(),

      this.hermesDb
        .selectFrom('EmailSenderSignatures')
        .selectAll()
        .where('ownerId', '=', ownerId)
        .$if(!!dto.domainNames?.length, (qb) => qb.where('domain', 'in', dto.domainNames!))
        .limit(limit)
        .offset(offset)
        .execute(),
    ])

    return paginate(signatures, count.count, dto.perPage)
  }

  async getSenderSignatureById(signatureId: string, ownerId: string) {
    return await this.hermesDb
      .selectFrom('EmailSenderSignatures')
      .selectAll()
      .where('id', '=', signatureId)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()
  }

  async verifySenderSignatureConfirmation(signatureId: string, ownerId: string) {
    const signature = await this.hermesDb
      .selectFrom('EmailSenderSignatures')
      .selectAll()
      .where('id', '=', signatureId)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    if (signature.confirmed) {
      return true
    }

    const signatureDetails = await this.postmarkAccountClient.getSenderSignature(
      signature.postmarkId,
    )

    if (!signatureDetails.Confirmed) {
      return false
    }

    await this.hermesDb
      .updateTable('EmailSenderSignatures')
      .set({ confirmed: true })
      .where('postmarkId', '=', signature.postmarkId)
      .where('ownerId', '=', ownerId)
      .execute()

    return true
  }

  async sendTemplateEmail(data: Static<typeof HermesSendTemplateEmailV1>) {
    const from = data.from || this.config.CLICKMAX_MAIL_FROM_CONTATO
    const fromDomain = from.split('@', 2)[1]!

    if (!this.config.CLICKMAX_POSTMARK_VALID_DOMAINS.includes(fromDomain)) {
      throw httpErrors.badRequest('Postmark emails must be sent with one of the valid domains')
    }

    const server = new pm.ServerClient(this.config.CLICKMAX_POSTMARK_TRANSACTIONAL_SERVER_TOKEN)

    const response = await server.sendEmailWithTemplate({
      TemplateAlias: data.template.alias,
      TemplateModel: data.template.model,
      From: from,
      Bcc: data.bcc,
      Cc: data.cc,
      ReplyTo: data.replyTo,
      To: data.to,
      MessageStream: data.messageStream || 'outbound',
      Attachments: data.attachments?.map((d) => ({
        Content: d.content,
        ContentID: d.contentId || null,
        ContentType: d.contentType,
        Name: d.name,
        ContentLength: d.contentLength,
      })),
    })

    return {
      to: response.To,
      cc: response.Cc,
      submittedAt: new Date(response.SubmittedAt),
      messageId: response.MessageID,
      errorCode: response.ErrorCode,
      message: response.Message,
    }
  }

  async previewEmailMessage(
    dto: PreviewEmailMessageSchema,
    ownerId: string,
    log: FastifyBaseLogger,
  ) {
    const [senderSignature, message] = await Promise.all([
      this.hermesDb
        .selectFrom('EmailSenderSignatures')
        .selectAll()
        .where('id', '=', dto.senderSignatureId)
        .where('ownerId', '=', ownerId)
        .executeTakeFirstOrThrow(),
      this.hermesDb
        .selectFrom('Messages')
        .innerJoin('EmailStream', 'EmailStream.streamType', 'Messages.emailStreamType')
        .innerJoin('MessageContents', 'MessageContents.messageId', 'Messages.id')
        .select([
          'Messages.emailSubject',
          'EmailStream.postmarkId',
          'EmailStream.serverToken',
          'MessageContents.content',
          'MessageContents.format',
        ])
        .where('Messages.id', '=', dto.messageId)
        .where('Messages.ownerId', '=', ownerId)
        .executeTakeFirstOrThrow(),
    ])

    const server = new pm.ServerClient(message.serverToken)

    const response = await server.sendEmailBatch(
      dto.to.map((to) => ({
        From: senderSignature.emailAddress,
        To: to,
        Subject: message.emailSubject ?? 'Preview Email',
        MessageStream: message.postmarkId,
        HtmlBody: message.format === 'html' ? message.content : undefined,
        TextBody: message.format === 'text' ? message.content : undefined,
      })),
    )

    const errors = response.filter((r) => r.ErrorCode !== 0)

    if (errors.length > 0) {
      log.error({ errors }, 'Failed to send preview email message')
      throw httpErrors.badRequest('Failed to send test email')
    }

    return true
  }

  async getEmailMetrics(ownerId: string) {
    const totalSenderSignatures = await this.hermesDb
      .selectFrom('EmailSenderSignatures')
      .select((s) => s.fn.countAll<number>().as('count'))
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    // sempre vai ser todos pq a assinatura de email nao conecta
    // quem tem status é o domain, caso o domain seja conectado
    // as assinaturas de email são automaticamente conectadas
    return {
      totalSenderSignatures: +totalSenderSignatures.count,

      // nao existe status em email
      connectedSenderSignatures: +totalSenderSignatures.count,
      disconnectedSenderSignatures: 0,
    }
  }
}
