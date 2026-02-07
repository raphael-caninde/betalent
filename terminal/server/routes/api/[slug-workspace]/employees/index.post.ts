import { z } from 'zod/v4'
import type { EmployeeDTO } from '~/server/app/core/dto/employee'
import type { Employee } from '~/server/app/core/models/employee-model'
import { handleError } from '~/server/errors/handleError'
import { crudAbility } from '~/server/policies/admin.ability'
import { createEmployeeSchema } from '~/utils/schemas/employee-schema'

export default defineEventHandler<
  { body: EmployeeDTO },
  Promise<{ data: { employee: Employee } } | { data: { employee: Employee; token: string } }>
>(async (event) => {
  const { services } = useCoreModule()
  const body = await readValidatedBody(event, createEmployeeSchema.parse)
  const param = await getValidatedRouterParams(event, z.object({ 'slug-workspace': z.string() }).parse)

  try {
    await requireAuth(event)

    await authorize(event, crudAbility, event.context.auth.role)
    const workspace = await services.workspace.getBySlug(param['slug-workspace'])

    const { password, roleId, ...employeData } = body

    if (password) {
      if (!roleId) {
        throw createError({ statusCode: 400, statusMessage: 'A Permissão é obrigatória quando uma senha é fornecida' })
      }
      await services.role.getById(roleId)
    }

    let employee = await services.employee.getByEmail(body.email)

    await services.company.getById(body.companyId)

    if (!employee) {
      employee = await services.employee.create({ ...employeData, workspaceId: workspace.id })
    }

    if (employee.deletedAt) {
      employee = await services.employee.update({
        id: employee.id,
        employe: { deletedAt: null, ...employeData, workspaceId: workspace.id },
      })
    }

    if (password) {
      const { user, token } = await auth.api.signUpEmail({
        body: {
          name: body.name,
          email: body.email,
          password,
        },
      })

      const result = await services.user.updateUser(
        {
          id: user.id,
          employeeId: employee.id,
          roleId,
          name: employee.name,
          email: employee.email,
        },
        workspace.id,
      )
      if (!result) {
        throw createError({ statusCode: 500, statusMessage: 'Erro ao vincular usuário ao funcionário' })
      }
      return { data: { employee, token }, statusCode: 201 }
    }

    return { data: { employee }, statusCode: 201 }
  } catch (err) {
    throw handleError(err)
  }
})
