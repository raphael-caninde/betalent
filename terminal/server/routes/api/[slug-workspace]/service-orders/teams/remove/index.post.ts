import { handleError } from '~/server/errors/handleError'
import { addTeamInOrderAbility } from '~/server/policies/service-order.ability'
import { removeServiceOrderTeamSchema } from '~/utils/schemas/service-order-team-schema'

export default defineEventHandler<Promise<{ message: string }>>(async (event) => {
  const { services } = useCoreModule()
  const body = await readValidatedBody(event, removeServiceOrderTeamSchema.parse)
  try {
    await requireAuth(event)
    const { role } = event.context.auth

    await authorize(event, addTeamInOrderAbility, role)

    await services.serviceOrder.getById(body.serviceOrderId)

    await Promise.all(
      body.employeeIds.map((employeeId) =>
        services.serviceOrderTeam.removeEmployeeFromTeam(body.serviceOrderId, employeeId),
      ),
    )

    return {
      message: `Trabalhadores removidos da Ordem de Serviço ${body.serviceOrderId} com sucesso`,
      statusCode: 200,
    }
  } catch (err) {
    throw handleError(err)
  }
})
