import type { MessageMode, MessagePlatform } from '@clickmax/models/hermes'
import { UnrecoverableError } from 'bullmq'
import type { ProcessorContext } from '../queue/context.js'
import type { MessageParamsSchema } from '../queue/models.js'
import { processEmailIndividualMessage } from './email/individual.js'
import { processTelegramIndividualMessage } from './telegram/individual.js'
import { processWhatsappIndividualMessage } from './whatsapp/individual.js'

/**
 * Processa uma mensagem de acordo com o modo e plataforma
 */
export function processMessage(
  mode: MessageMode,
  platform: MessagePlatform,
  data: MessageParamsSchema,
  context: ProcessorContext,
) {
  switch (`${platform} ${mode}` as const) {
    case 'whatsapp individual':
      return processWhatsappIndividualMessage(data, context)

    case 'telegram individual':
      return processTelegramIndividualMessage(data, context)

    case 'email individual':
      // FIXME: suportar email system
      // case 'email system':
      return processEmailIndividualMessage(data, context)

    default:
      throw new UnrecoverableError('Unknown job type')
  }
}
