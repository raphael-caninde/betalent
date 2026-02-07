import { z } from 'zod/v4'
import type { UserDTO } from '~/server/app/core/dto/user'
import type { User } from '~/server/app/core/models/user-model'
import { handleError } from '~/server/errors/handleError'
import { crudAbility } from '~/server/policies/admin.ability'
import { updateUserSchema } from '~/utils/schemas/user-schema'

export default defineEventHandler<{ body: UserDTO }, Promise<{ data: User }>>(async (event) => {
  const { services } = useCoreModule()
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.string() }).parse)

  const body = await readValidatedBody(event, updateUserSchema.parse)
  try {
    await requireAuth(event)
    await authorize(event, crudAbility, event.context.auth.role)

    await services.user.getById(id)

    await services.role.getById(body.roleId)

    if (body.employeeId) {
      await services.employee.getById(body.employeeId)
    }

    const data = await services.user.updateUser(body)

    return { data, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
