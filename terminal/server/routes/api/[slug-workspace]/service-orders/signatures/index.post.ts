import type { ServiceOrderSignatureDTO } from '~/server/app/core/dto/service-order-signature'
import type { ServiceOrderSignature } from '~/server/app/core/models/service-order-signature-model'
import { handleError } from '~/server/errors/handleError'

import { createtServiceOrderSignatureSchema } from '~/utils/schemas/service-order-schema'

export default defineEventHandler<{ body: ServiceOrderSignatureDTO }, Promise<{ data: ServiceOrderSignature }>>(
  async (event) => {
    const { services } = useCoreModule()
    const body = await readValidatedBody(event, createtServiceOrderSignatureSchema.parse)
    const { employeeId, serviceOrderId } = body
    try {
      await requireAuth(event)
      const serviceOrder = await services.serviceOrder.getById(serviceOrderId)
      const employee = await services.employee.getById(employeeId)

      const data = await services.serviceOrderSignature.create(body)

      const emails = await services.serviceOrder.getInvolvedEmails(serviceOrder.id)

      await services.emailService.sendEmail({
        emails,
        subject: 'Nova assinatura na Ordem de Serviço',
        customData: {
          code: serviceOrder.code,
          action: `Assianda por : ${employee.name}  às ${new Date().toLocaleString()}`,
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
