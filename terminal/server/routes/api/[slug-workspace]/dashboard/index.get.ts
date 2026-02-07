import { z } from 'zod'
import { handleError } from '~/server/errors/handleError'
import { crudAbility } from '~/server/policies/admin.ability'

export default defineEventHandler(async (event) => {
  await requireAuth(event)
  const { services } = useCoreModule()
  const params = await getValidatedRouterParams(
    event,
    z.object({
      'slug-workspace': z.string(),
    }).parse,
  )

  const query = getQuery(event)
  const startDate = query.start ? new Date(query.start as string) : undefined
  const endDate = query.end ? new Date(query.end as string) : undefined

  const slug = params['slug-workspace']

  const workspace = await services.workspace.getBySlug(slug)

  try {
    await authorize(event, crudAbility, event.context.auth.role)

    const result = await services.serviceOrder.getMetrics({
      workspaceId: workspace.id,
      startDate,
      endDate,
    })

    return { data: result }
  } catch (err) {
    throw handleError(err)
  }
})
