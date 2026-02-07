import { z } from 'zod'
import type { EmployeeDocument } from '~/server/app/core/models/employee-document.model'
import { handleError } from '~/server/errors/handleError'

export default defineEventHandler<Promise<{ data: EmployeeDocument }>>(async (event) => {
  await requireAuth(event)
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

    await services.employee.getById(employeeId)
    const data = await services.employeeDocument.getById(id)

    return { data, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
