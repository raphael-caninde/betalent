import { z } from 'zod/v4'
import type { Company } from '~/server/app/core/models/company-model'
import { handleError } from '~/server/errors/handleError'

export default defineEventHandler<Promise<{ data: Company[] }>>(async (event) => {
  const { services } = useCoreModule()

  const query = getQuery(event)
  const param = await getValidatedRouterParams(event, z.object({ 'slug-workspace': z.string() }).parse)

  const queryPage = query.page as string | undefined
  const queryLimit = query.limit as string | undefined
  const name = query.name as string | undefined
  const email = query.email as string | undefined
  const phone = query.phone as string | undefined
  const cnpj = query.cnpj as string | undefined

  try {
    const workspace = await services.workspace.getBySlug(param['slug-workspace'])
    const { data, total, page, limit, totalPages } = await services.company.getAll({
      page: queryPage ? Number(queryPage) : undefined,
      limit: queryLimit ? Number(queryLimit) : undefined,
      name,
      email,
      phone,
      cnpj,
      workspaceId: workspace.id,
    })

    return { data, total, page, limit, totalPages, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
