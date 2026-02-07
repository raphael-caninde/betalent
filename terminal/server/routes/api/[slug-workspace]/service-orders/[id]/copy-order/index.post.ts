import { z } from 'zod/v4'
import { handleError } from '~/server/errors/handleError'
import { crudAbility } from '~/server/policies/admin.ability'

export default defineEventHandler<Promise<{ data: {} }>>(async (event) => {
  const { services } = useCoreModule()
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.uuid() }).parse)

  try {
    await requireAuth(event)
    const { user, role } = event.context.auth
    const createdBy = user.employeeId

    await authorize(event, crudAbility, role)

    const serviceOrder = await services.serviceOrder.getById(id)

    const data = await services.serviceOrder.copyOrder({ serviceOrderId: serviceOrder.id, createdBy })

    return { statusCode: 200, data }
  } catch (err) {
    throw handleError(err)
  }
})
