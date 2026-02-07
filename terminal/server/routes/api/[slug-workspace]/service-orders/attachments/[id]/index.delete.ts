import { z } from 'zod/v4'
import { handleError } from '~/server/errors/handleError'

export default defineEventHandler<Promise<{ message: string }>>(async (event) => {
  const { services } = useCoreModule()
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.uuid() }).parse)

  try {
    await requireAuth(event)
    const attachment = await services.serviceOrderAttachment.getById(id)

    const serviceOrder = await services.serviceOrder.getById(attachment.serviceOrderId)

    await services.serviceOrderAttachment.delete({
      attachment,
      changedByUserId: event.context.auth.user.employeeId,
    })

    const emails = await services.serviceOrder.getInvolvedEmails(id)

      await services.emailService.sendEmail({
        emails,
        subject: 'Anexo removido na Ordem de Serviço',
        customData: {
          code: serviceOrder.code,
          action: `Anexo removido em ${new Date().toLocaleString()}`,
          serviceType: serviceOrder.serviceType,
        },
      })

    return { message: 'Anexo deletado com sucesso' }
  } catch (err) {
    throw handleError(err)
  }
})
