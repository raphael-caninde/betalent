import type { ServiceOrderAttachmentDTO } from '~/server/app/core/dto/service-order-attachment'
import type { ServiceOrderAttachment } from '~/server/app/core/models/service-order-attachment-model'
import { handleError } from '~/server/errors/handleError'

import { createServiceOrderAttachmentSchema } from '~/utils/schemas/service-order-schema'

export default defineEventHandler<{ body: ServiceOrderAttachmentDTO }, Promise<{ data: ServiceOrderAttachment }>>(
  async (event) => {
    const { services } = useCoreModule()
    const body = await readValidatedBody(event, createServiceOrderAttachmentSchema.parse)

    try {
      await requireAuth(event)
      const serviceOrder = await services.serviceOrder.getById(body.serviceOrderId)

      const data = await services.serviceOrderAttachment.create({
        serviceOrderAttachment: body,
        changedByUserId: event.context.auth.user.employeeId,
      })

      const emails = await services.serviceOrder.getInvolvedEmails(serviceOrder.id)

      await services.emailService.sendEmail({
        emails,
        subject: 'Novo anexo adicionado na Ordem de Serviço',
        customData: {
          code: serviceOrder.code,
          action: `Anexo adicionado em ${new Date().toLocaleString()}`,
          serviceType: serviceOrder.serviceType,
        },
      })

      return {
        data,
        statusCode: 201,
      }
    } catch (err) {
      throw handleError(err)
    }
  },
)
