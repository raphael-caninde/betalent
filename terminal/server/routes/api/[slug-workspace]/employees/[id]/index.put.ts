import { z } from 'zod'
import type { EmployeeDTO } from '~/server/app/core/dto/employee'
import type { Employee } from '~/server/app/core/models/employee-model'
import { handleError } from '~/server/errors/handleError'
import { crudAbility } from '~/server/policies/admin.ability'
import { updateEmployeSchema } from '~/utils/schemas/employee-schema'

export default defineEventHandler<{ body: EmployeeDTO }, Promise<{ data: Employee }>>(async (event) => {
  const { services } = useCoreModule()
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.string().uuid() }).parse)

  const body = await readValidatedBody(event, updateEmployeSchema.parse)
  try {
    await requireAuth(event)
    await authorize(event, crudAbility, event.context.auth.role)

    if (body.roleId) {
      await services.role.getById(body.roleId)
    }

    await services.company.getById(body.companyId)

    const data = await services.employee.update({ id, employe: body })

    return { data, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
