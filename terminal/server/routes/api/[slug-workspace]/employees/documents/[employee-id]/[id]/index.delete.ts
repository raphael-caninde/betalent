import { z } from 'zod'
import { handleError } from '~/server/errors/handleError'
import { crudAbility } from '~/server/policies/admin.ability'

export default defineEventHandler<Promise<{ message: string }>>(async (event) => {
  const { services } = useCoreModule()

  const params = await getValidatedRouterParams(
    event,
    z.object({
      'employee-id': z.string().uuid(),
      id: z.string().uuid(),
    }).parse,
  )

  const employeeId = params['employee-id']
  const id = params.id

  try {
    await requireAuth(event)
    await authorize(event, crudAbility, event.context.auth.role)

    await services.employee.getById(employeeId)
    await services.employeeDocument.getById(id)

    await services.employeeDocument.delete(id)

    return { message: `document with ID ${id} deleted successfully`, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
