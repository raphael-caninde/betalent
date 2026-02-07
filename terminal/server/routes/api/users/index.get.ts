import type { User } from '~/server/app/core/models/user-model'
import { handleError } from '~/server/errors/handleError'
import { seeResourceAbility } from '~/server/policies/admin.ability'

export default defineEventHandler<Promise<{ data: User[] }>>(async (event) => {
  const { services } = useCoreModule()
  const query = getQuery(event)

  const queryPage = query.page as string | undefined
  const queryLimit = query.limit as string | undefined
  const name = query.name as string | undefined
  const slug = query.slug as string | undefined
  const email = query.email as string | undefined

  try {
    await requireAuth(event)

    const workspace = await services.workspace.getBySlug(slug ? slug : 'terminal')
    await authorize(event, seeResourceAbility)

    const { data, total, page, limit, totalPages } = await services.user.getAll({
      page: queryPage ? Number(queryPage) : undefined,
      limit: queryLimit ? Number(queryLimit) : undefined,
      name,
      workspaceId: workspace.id,
      email,
    })

    return { data, total, page, limit, totalPages, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
