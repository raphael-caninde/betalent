import { z } from 'zod/v4'
import type { Equipment } from '~/server/app/core/models/equipment-model'
import { handleError } from '~/server/errors/handleError'

export default defineEventHandler<Promise<{ data: Equipment[] }>>(async (event) => {
  const { services } = useCoreModule()
  const query = getQuery(event)
  const param = await getValidatedRouterParams(event, z.object({ 'slug-workspace': z.string() }).parse)

  const queryPage = query.page as string | undefined
  const queryLimit = query.limit as string | undefined
  const name = query.name as string | undefined
  const code = query.code as string | undefined

  try {
    await requireAuth(event)
    const workspace = await services.workspace.getBySlug(param['slug-workspace'])

    const { data, total, page, limit, totalPages } = await services.equipament.getAll({ workspaceId: workspace.id, name, code, page: queryPage ? Number(queryPage) : undefined, limit: queryLimit ? Number(queryLimit) : undefined })

    return { data, total, page, limit, totalPages , statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
