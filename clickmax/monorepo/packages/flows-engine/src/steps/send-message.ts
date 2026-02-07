import { createInternalAuthHeaders } from '@clickmax/auth'
import type { SendMessageStepSchema, SendTelegramMessageStepSchema } from '@clickmax/flows-elements'
import type {
  CreateMessageSchema,
  CreateMessageSchemaAnyOfContentsItem,
  SendMessageBodyExtraLeadIds,
} from '@clickmax/hermes-sdk'
import { sql } from 'kysely'
import { t } from 'try'
import { JobError } from '../util/error.js'
import { assertType, type ProcessorContext, type StepHandlerResult } from '../util/types.js'

export async function* handleSendMessageStep(
  step: SendMessageStepSchema,
  instanceIds: string[],
  ctx: ProcessorContext,
): StepHandlerResult<SendMessageStepSchema> {
  const instances = await ctx.flowsDb
    .selectFrom('FlowInstances')
    .where('id', 'in', instanceIds)
    .select(['state', 'id', 'ownerId'])
    .stream()

  const waitForReply =
    // Quando tiver callback (collect step ou button)
    (step as SendTelegramMessageStepSchema).input.callback

  let isNextStepTimeout = false

  // Valida se a próxima step é um timeout, pois caso for, não devemos
  // parar no send message
  if (waitForReply && typeof step.target === 'string') {
    const nextStep = await ctx.flowsDb
      .selectFrom('FlowsStep')
      .select('type')
      .where('id', '=', step.target)
      .executeTakeFirst()

    isNextStepTimeout = nextStep?.type === 'timeout'
  }

  let ownerId: string | undefined
  const leadsToSend: SendMessageBodyExtraLeadIds = {}

  for await (const instance of instances) {
    if (!instance.state.leadId) {
      ctx.log.info({ instanceId: instance.id }, 'Skipping instance without leadId')
      continue
    }

    ownerId ??= instance.ownerId

    // O hermes faz um Object.keys() para saber os leads, por isso temos
    // que sempre mandar um objeto, mesmo sem chaves nenhumas
    leadsToSend[instance.state.leadId] = {
      replyWebhook: waitForReply ? ctx.createResumeUrl(instance.id) : undefined,
    }

    yield {
      instanceId: instance.id,
      next: waitForReply && !isNextStepTimeout ? 'halt' : 'continue',
    }
  }

  // Não teremos ownerId se não tivermos instâncias com leads (loop vazio)
  if (!ownerId) {
    ctx.log.warn('Skipping early because no instances with leads could be found')
    return
  }

  ctx.log.info('Collected targets, sending to hermes')

  // Todas as instâncias temo mesmo ownerId
  const headers = createInternalAuthHeaders(ctx.config, ownerId)

  let messageId = step.input.target?.messageId

  if (!messageId) {
    const createDto = stepToCreateMessage(step)

    ctx.log.debug(createDto, 'Creating hermes message')

    const [ok, error, response] = await t(ctx.hermesApi.createMessage(createDto, { headers }))

    if (!ok) {
      ctx.log.error(error, 'Error while trying to create hermes message')
      throw error
    }

    // Altera o input.target.messageId do banco
    // para que os próximos jobs possam reutilizar a mensagem
    await ctx.flowsDb
      .updateTable('FlowsStep')
      .set(
        'input',
        sql`jsonb_set(jsonb_set(input, '{target}', COALESCE(input->'target', '{}'::jsonb)), '{target,messageId}', to_jsonb(${response.id}::text))`,
      )
      .where('id', '=', step.id)
      .executeTakeFirstOrThrow()

    messageId = response.id
  }

  const [ok, error] = await t(
    ctx.hermesApi.sendMessage(
      messageId,
      { extraLeadIds: leadsToSend, extraListIds: [] },
      { headers },
    ),
  )

  if (!ok) {
    ctx.log.error(error, 'Error while trying to send hermes message')
    throw error
  }
}

/**
 * Converte um passo de envio de mensagem para o corpo de criação de mensagem
 */
function stepToCreateMessage(step: SendMessageStepSchema): CreateMessageSchema {
  // bem verboso porém super legível. Tentei otimizar mas ficou confuso de
  // entender e não vale a pena
  const stepMetadata = step.meta?.data as { fileName: string } | undefined
  switch (step.input.type) {
    case 'email':
      return {
        // definido manualmente depois
        leadIds: [],
        listIds: [],
        mode: 'individual',
        service: 'workflows',

        platform: 'email',
        emailSenderSignatureId: step.input.emailSenderSignatureId,
        emailStreamType: 'transactional',
        emailSubject: step.input.message.subject,

        contents: [
          {
            content: step.input.message.content,
            format: step.input.message.type,
          },
        ],
      }

    case 'telegram': {
      return {
        // definido manualmente depois
        leadIds: [],
        listIds: [],
        mode: 'individual',
        service: 'workflows',

        platform: 'telegram',
        telegramBotId: step.input.telegramBotId,

        contents: [
          {
            order: 0,
            content: step.input.message.content,
            format: step.input.message.type,
            fileExtension: step.input.message.fileExtension!,
            ...(step.input.message.type === 'file' && { fileName: stepMetadata?.fileName ?? '' }),
          },
        ],
      }
    }
    case 'whatsapp': {
      let contentItem: CreateMessageSchemaAnyOfContentsItem

      switch (step.input.message.type) {
        case 'file':
          contentItem = {
            order: 0,
            content: step.input.message.content,
            format: step.input.message.type,
            fileName: stepMetadata?.fileName ?? '',
            fileExtension: step.input.message.fileExtension!,
          }
          break
        case 'button':
          contentItem = {
            order: 0,
            content: step.input.message.content,
            format: step.input.message.type,
            buttons: step.input.message.buttons ?? [],
          }
          break
        default:
          contentItem = {
            order: 0,
            content: step.input.message.content,
            format: step.input.message.type,
          }
          break
      }

      return {
        // Definido manualmente depois
        leadIds: [],
        listIds: [],
        mode: 'individual',
        service: 'workflows',

        platform: 'whatsapp',
        whatsappInstanceAllocationId: step.input.whatsappInstanceAllocationId,

        contents: [contentItem],
      }
    }

    default:
      assertType<typeof step.input, never>(true)
      throw new JobError('Unknown message type', { step })
  }
}
