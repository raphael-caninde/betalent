import { z } from 'zod'
import type { EmployeeDocument } from '~/server/app/core/models/employee-document.model'
import { handleError } from '~/server/errors/handleError'

export default defineEventHandler<Promise<{ data: EmployeeDocument[] }>>(async (event) => {
  const { services } = useCoreModule()
  const params = await getValidatedRouterParams(
    event,
    z.object({
      'employee-id': z.string().uuid(),
    }).parse,
  )

  const id = params['employee-id']

  try {
    await requireAuth(event)

    await services.employee.getById(id)
    const data = await services.employeeDocument.getAllByEmployeeId(id)

    return { data, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
