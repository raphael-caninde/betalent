import { listener } from '@clickmax/base-events'
import { HermesWhatsappInstanceDisconnectedV1 } from '@clickmax/hermes-events'
import type { HermesEventDispatcherContext } from '../dispatcher.js'

export const HermesWhatsappInstanceDisconnectedListener = listener(
  HermesWhatsappInstanceDisconnectedV1,
  hermesWhatsappInstanceDisconnectedHandler,
)

async function hermesWhatsappInstanceDisconnectedHandler(
  context: HermesEventDispatcherContext,
  dto: {
    ownerId: string
    phoneNumber: string
  },
) {
  const owner = await context.apiDb
    .selectFrom('Users')
    .select('Users.email')
    .where('id', '=', dto.ownerId)
    .executeTakeFirstOrThrow()

  const sendMailResponse = await context.emailService.sendTemplateEmail({
    template: {
      alias: 'cm-whatsapp-disconnected-template',
      model: {
        email: owner.email,
        phone: dto.phoneNumber,
      },
    },
    from: 'updates@clickmax.io',
    to: owner.email,
    messageStream: 'outbound',
  })

  if (sendMailResponse.errorCode) {
    context.logger?.error(sendMailResponse, 'Failed to send email')
  }
}
