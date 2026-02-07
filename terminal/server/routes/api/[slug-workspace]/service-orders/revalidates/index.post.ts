import type { ServiceOrderRevalidateDTO } from '~/server/app/core/dto/service-order'
import type { ServiceOrderRevalidate } from '~/server/app/core/models/service-order-revalidate-model'
import { handleError } from '~/server/errors/handleError'
import { createServiceOrderRevalidateSchema } from '~/utils/schemas/service-order-schema'

export default defineEventHandler<{ body: ServiceOrderRevalidateDTO }, Promise<{ data: ServiceOrderRevalidate }>>(
  async (event) => {
    const { services } = useCoreModule()

    const body = await readValidatedBody(event, createServiceOrderRevalidateSchema.parse)

    try {
      await requireAuth(event)

      const serviceOrder = await services.serviceOrder.getById(body.serviceOrderId)

      const data = await services.serviceOrderRevalidate.create(body)

      const emails = await services.serviceOrder.getInvolvedEmails(serviceOrder.id)

      await services.emailService.sendEmail({
        emails,
        subject: 'Ordem de Serviço Revalidada',
        customData: {
          code: serviceOrder.code,
          action: `A ordem de serviço foi revalidada às ${new Date().toLocaleString()}`,
          serviceType: serviceOrder.serviceType,
        },
      })

      return { data, statusCode: 200 }
    } catch (err) {
      throw handleError(err)
    }
  },
)
