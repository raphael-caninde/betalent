import { StreamUtils } from '@clickmax/api-utils'
import { CMConstants } from '@clickmax/constants'
import type { HermesKyselyDb, MessageContents } from '@clickmax/models/hermes'
import { UnrecoverableError } from 'bullmq'
import type { Selectable } from 'kysely'
import { jsonArrayFrom } from 'kysely/helpers/postgres'
import pm from 'postmark'
import stringTemplate from 'string-template'
import { t } from 'try'
import type { SendEmailBodySchema } from '../../index.js'
import type { ProcessorContext } from '../../queue/context.js'
import type { MessageParamsSchema } from '../../queue/models.js'
import { indexById } from '../../util/array.js'
import { JobError } from '../../util/error.js'
import {
  InstanceTarget,
  setFailedMessageInstance,
  setSentMessageInstance,
} from '../../util/messages.js'
import type { HermesLogger } from '../../util/types.js'

/**
 * O postmark suporta até 50Mb por email incluindo anexos e o conteúdo do email
 * limitamos a 44Mb para tmb incluir do conteúdo do email
 *
 * @see  https://postmarkapp.com/developer/api/email-api#send-batch-emails
 */
const MAX_POSTMARK_EMAIL_SIZE_BYTES = 44 * 1024 * 1024

export async function processEmailIndividualMessage(
  data: MessageParamsSchema,
  context: ProcessorContext,
) {
  const message = await context.hermesDb
    .selectFrom('Messages')
    .selectAll('Messages')
    .where('id', '=', data.messageId)
    .select((eb) =>
      jsonArrayFrom(
        eb
          .selectFrom('MessageContents')
          .selectAll('MessageContents')
          .whereRef('MessageContents.messageId', '=', 'Messages.id')
          .orderBy('order', 'asc'),
      ).as('contents'),
    )
    .executeTakeFirstOrThrow()

  context.hermesDb.fixInnerSnakeCase(message, 'contents')

  // Isso deveria ter sido validado no CRUD
  if (!message.emailSenderSignatureId || !message.emailStreamType || !message.emailSubject) {
    context.log.debug({ message, data })
    throw new UnrecoverableError(
      'emailSenderSignatureId, emailStreamType, emailSubject is required when sending email messages.',
    )
  }

  const mainContent = message.contents.find((c) => c.format === 'html' || c.format === 'text')

  if (!mainContent) {
    throw new UnrecoverableError('Message content not found')
  }

  const { messageTotalByteSize, postmarkAttachments } = await fetchContentAttachments(
    message.contents,
  )

  const perInstanceByteSize = Buffer.byteLength(mainContent.content) + messageTotalByteSize
  const maxEmailsPerBatch = Math.min(
    499,
    Math.floor(MAX_POSTMARK_EMAIL_SIZE_BYTES / perInstanceByteSize),
  )

  if (maxEmailsPerBatch < 0) {
    throw new UnrecoverableError('Message attachments size is too big')
  }

  const [emailSenderSignature, emailStream, messageInstanceCount] = await Promise.all([
    context.hermesDb
      .selectFrom('EmailSenderSignatures')
      .selectAll('EmailSenderSignatures')
      .where('id', '=', message.emailSenderSignatureId)
      .executeTakeFirstOrThrow(() => new JobError('EmailSenderSignature not found', message)),

    context.hermesDb
      .selectFrom('EmailStream')
      .select(['id', 'serverToken', 'postmarkId'])
      .where('streamType', '=', message.emailStreamType)
      .where('ownerId', '=', message.ownerId)
      .executeTakeFirstOrThrow(() => new JobError('EmailStream not found', message)),

    context.hermesDb
      .selectFrom('MessageInstances')
      .where('messageId', '=', data.messageId)
      .where('status', '=', 'queued')
      .select((eb) => eb.fn.count<number>('id').as('count'))
      .executeTakeFirstOrThrow(() => new JobError('MessageInstances not found', message)),
  ])

  // Isso aqui pode acontecer caso a transaction que enviou a mensagem ainda
  // não tenha sido comitada, mas é um erro que não pode ser recuperado
  if (+messageInstanceCount.count === 0) {
    throw new Error('No message instances found for this message')
  }

  const messagesInstanceStream = context.hermesDb
    .selectFrom('MessageInstances')
    .where('messageId', '=', data.messageId)
    .where('status', '=', 'queued')
    .select(['leadId', 'id'])
    .stream()

  for await (const messageInstances of StreamUtils.batch(
    messagesInstanceStream,
    CMConstants.Db.getBatchColumnsInsert(8),
  )) {
    const leads = await indexById(
      context.crmDb
        .selectFrom('Leads')
        .select(['id', 'name', 'email'])
        .where(
          'id',
          'in',
          messageInstances.map((m) => m.leadId),
        )
        .where('email', 'is not', null)
        .execute(),
    )

    const batchMessageInstance: SendEmailBodySchema = {
      serverToken: emailStream.serverToken,
      batch: [],
    }

    for (let i = 0; i < messageInstances.length; i++) {
      const messageInstance = messageInstances[i]!
      const lead = leads[messageInstance.leadId]

      if (!lead) {
        context.log?.warn({ message, messageInstance }, 'Cannot process lead without email')
        continue
      }

      const content = stringTemplate(mainContent.content, {
        name: lead.name || '',
        email: lead.email || '',
      })

      batchMessageInstance.batch.push({
        message: {
          From: emailSenderSignature.emailAddress,
          To: lead.email!,
          Subject: message.emailSubject,
          MessageStream: emailStream.postmarkId,
          // TODO: templateModel & templateAlias no caso de emailTemplate
          HtmlBody: mainContent.format === 'html' ? content : undefined,
          TextBody: mainContent.format === 'text' ? content : undefined,
          Attachments: postmarkAttachments,
          Metadata: {
            messageId: messageInstance.id,
          },
        },
        messageInstanceId: messageInstance.id,
      })

      if (batchMessageInstance.batch.length === maxEmailsPerBatch) {
        await processQueueAndSendEmails(batchMessageInstance, context.hermesDb, context.log)
        batchMessageInstance.batch.length = 0
      }
    }

    if (batchMessageInstance.batch.length > 0) {
      await processQueueAndSendEmails(batchMessageInstance, context.hermesDb, context.log)
    }

    await context.updateProgress((x) => x + 1 / Number(messageInstanceCount.count))
  }

  context.log.info({ count: messageInstanceCount }, 'All messages sent')

  return true
}

async function fetchContentAttachments(contents: Selectable<MessageContents>[]) {
  let messageTotalByteSize = 0

  const postmarkAttachments = await Promise.all(
    contents
      .filter((c) => c.format === 'attachment')
      .map(async (content): Promise<pm.Attachment> => {
        const [ok, error, res] = await t(fetch(content.content))

        if (!ok) {
          throw new Error(`Error fetching attachment content: ${error}`)
        }

        const contentType = res.headers.get('Content-Type')

        if (!contentType) {
          throw new Error('Missing Content-Type header')
        }

        // transforma o conteúdo do anexo em base64
        const contentBase64 = await res
          .arrayBuffer()
          .then((buffer) => Buffer.from(buffer).toString('base64'))

        // Soma o tamanho pós base64
        messageTotalByteSize += contentBase64.length

        return {
          ContentType: contentType,
          Name: content.fileName!,
          Content: contentBase64,
          ContentID: null,
        }
      }),
  )

  return {
    messageTotalByteSize,
    postmarkAttachments,
  }
}

async function processQueueAndSendEmails(
  dto: SendEmailBodySchema,
  hermesDb: HermesKyselyDb,
  log: HermesLogger,
) {
  const sdk = new pm.ServerClient(dto.serverToken)

  const responses = await sdk.sendEmailBatch(dto.batch.map((m) => m.message))

  /**
   * @link https://postmarkapp.com/developer/api/email-api#send-batch-emails
   * De acordo com a documentação...
   * "(the results are ordered the same as the original messages)".
   *
   * Postmark garante que a resposta é ordenada da mesma forma que as mensagens originais.
   */
  if (dto.batch.length !== responses.length) {
    log.error({ batch: dto.batch, response: responses })
    throw new Error("Internal error! The number of message instances doesn't match the response")
  }

  log.debug({ responses }, 'Emails sent')

  let currentIndex = 0

  await Promise.all(
    responses.map((response) => {
      const payloadSendEmail = dto.batch[currentIndex++]!

      if (response.ErrorCode) {
        return setFailedMessageInstance(
          hermesDb,
          `${response.ErrorCode}\n${response.Message}`,
          InstanceTarget.SINGLE,
          payloadSendEmail.messageInstanceId,
          payloadSendEmail.message.To!,
          response.MessageID,
        )
      }

      return setSentMessageInstance(
        hermesDb,
        payloadSendEmail.messageInstanceId,
        payloadSendEmail.message.To!,
        response.MessageID,
      )
    }),
  )
}
