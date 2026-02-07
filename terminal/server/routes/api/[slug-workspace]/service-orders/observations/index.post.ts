import type { ObservationDTO } from '~/server/app/core/dto/observation'
import type { ServiceOrderObservation } from '~/server/app/core/models/service-order-observation-model'
import { handleError } from '~/server/errors/handleError'
import { createObservationsSchema } from '~/utils/schemas/observation-schema'

export default defineEventHandler<{ body: ObservationDTO }, Promise<{ data: ServiceOrderObservation }>>(
  async (event) => {
    const { services } = useCoreModule()
    const body = await readValidatedBody(event, createObservationsSchema.parse)

    try {
      await requireAuth(event)
      const { user } = event.context.auth
      const createdBy = user.employeeId

      const serviceOrder = await services.serviceOrder.getById(body.serviceOrderId)

      const data = await services.serviceOrder.addObservation({
        createdBy,
        serviceOrderId: body.serviceOrderId,
        description: body.description,
      })

      const emails = await services.serviceOrder.getInvolvedEmails(serviceOrder.id)

      await services.emailService.sendEmail({
        emails,
        subject: 'Nova observação adicionada na Ordem de Serviço',
        customData: {
          code: serviceOrder.code,
          action: `Observação registrada em ${new Date().toLocaleString()}`,
          serviceType: serviceOrder.serviceType,
        },
      })

      return { data, statusCode: 201 }
    } catch (err) {
      throw handleError(err)
    }
  },
)
