import type { ServiceOrderTeamDTO } from '~/server/app/core/dto/service-order-Team'
import { handleError } from '~/server/errors/handleError'
import { addTeamInOrderAbility } from '~/server/policies/service-order.ability'
import { createServiceOrderTeamSchema } from '~/utils/schemas/service-order-team-schema'

export default defineEventHandler<{ body: ServiceOrderTeamDTO }, Promise<{ message: string }>>(async (event) => {
  const { services } = useCoreModule()
  const body = await readValidatedBody(event, createServiceOrderTeamSchema.parse)

  try {
    await requireAuth(event)
    const { role } = event.context.auth
    await authorize(event, addTeamInOrderAbility, role)

    const serviceOrder = await services.serviceOrder.getById(body.serviceOrderId)

    await Promise.all(body.employeeIds.map((equipmentId: string) => services.employee.getById(equipmentId)))

    const insertableServiceOrderTeams = body.employeeIds.map((employeeId) => ({
      serviceOrderId: body.serviceOrderId,
      employeeId,
      type: body.teamType,
    }))

    await services.serviceOrderTeam.createMany(insertableServiceOrderTeams)

    const emails = await services.serviceOrder.getInvolvedEmails(serviceOrder.id)

    await services.emailService.sendEmail({
      emails,
      subject: 'Trabalhadores adicionados à Ordem de Serviço',
      customData: {
        code: serviceOrder.code,
        action: `Adicionada em ${new Date().toLocaleString()}`,
        serviceType: serviceOrder.serviceType,
      },
    })

    return { message: 'Teams added to service order successfully.', statusCode: 201 }
  } catch (err) {
    throw handleError(err)
  }
})
