import { z } from 'zod/v4'
import type { Area } from '~/server/app/core/models/area-model'
import { handleError } from '~/server/errors/handleError'

export default defineEventHandler<Promise<{ data: Area[] }>>(async (event) => {
  const { services } = useCoreModule()
  const param = await getValidatedRouterParams(event, z.object({ 'slug-workspace': z.string() }).parse)
  const query = getQuery(event)

  const queryPage = query.page as string | undefined
  const queryLimit = query.limit as string | undefined
  const name = query.name as string | undefined

  try {
    const workspace = await services.workspace.getBySlug(param['slug-workspace'])
    const { data, total, page, limit, totalPages } = await services.area.getAll({
      workspaceId: workspace.id,
      page: queryPage ? Number(queryPage) : undefined,
      limit: queryLimit ? Number(queryLimit) : undefined,
      name,
    })

    return { data, total, page, limit, totalPages, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
