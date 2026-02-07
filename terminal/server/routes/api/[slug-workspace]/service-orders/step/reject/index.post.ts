import type { RejectServiceOrderStepDTO } from '~/server/app/core/dto/service-order'
import { handleError } from '~/server/errors/handleError'
import { approveServiceOrderAbility } from '~/server/policies/service-order.ability'
import { approveServiceOrderStepSchema } from '~/utils/schemas/service-order-schema'

export default defineEventHandler<{ body: RejectServiceOrderStepDTO }, Promise<{ message: string }>>(async (event) => {
  const { services } = useCoreModule()
  const body = await readValidatedBody(event, approveServiceOrderStepSchema.parse)

  try {
    const serviceOrder = await services.serviceOrder.getById(body.serviceOrderId)

    await requireAuth(event)
    const { role } = event.context.auth

    const currentStep = await services.serviceOrder.getCurrentStep(body.serviceOrderId)
    await authorize(event, approveServiceOrderAbility, role, currentStep)

    const rejectedBy = event.context.auth.user.employeeId

    await services.serviceOrder.rejectStep({
      rejectedBy,
      ...body,
    })

    const emails = await services.serviceOrder.getInvolvedEmails(body.serviceOrderId)

    await services.emailService.sendEmail({
      emails,
      subject: 'Ordem de Serviço Atualizada',
      customData: {
        code: serviceOrder.code,
        action: `Ordem de serviço reprovada às ${new Date().toLocaleString()}`,
        serviceType: serviceOrder.serviceType,
      },
    })

    return { message: 'Step rejected successfully', statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
