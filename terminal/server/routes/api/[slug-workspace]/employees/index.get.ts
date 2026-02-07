import { z } from 'zod/v4'
import type { Employee } from '~/server/app/core/models/employee-model'
import { handleError } from '~/server/errors/handleError'
import { seeResourceAbility } from '~/server/policies/admin.ability'

export default defineEventHandler<Promise<{ data: Employee[] }>>(async (event) => {
  const { services } = useCoreModule()
  const param = await getValidatedRouterParams(event, z.object({ 'slug-workspace': z.string() }).parse)
  const query = getQuery(event)

  const queryPage = query.page as string | undefined
  const queryLimit = query.limit as string | undefined
  const name = query.name as string | undefined
  const email = query.email as string | undefined

  try {
    await authorize(event, seeResourceAbility)

    const workspace = await services.workspace.getBySlug(param['slug-workspace'])
    const { data, total, page, limit, totalPages } = await services.employee.getAll({
      workspaceId: workspace.id,
      page: queryPage ? Number(queryPage) : undefined,
      limit: queryLimit ? Number(queryLimit) : undefined,
      name,
      email,
    })

    return { data, total, page, limit, totalPages, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
