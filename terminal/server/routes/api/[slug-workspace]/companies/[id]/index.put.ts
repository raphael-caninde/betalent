import { z } from 'zod'
import type { UpdateAreaDTO } from '~/server/app/core/dto/area'
import type { Area } from '~/server/app/core/models/area-model'
import { handleError } from '~/server/errors/handleError'
import { crudAbility } from '~/server/policies/admin.ability'
import { updateCompanySchema } from '~/utils/schemas/company-schema'

export default defineEventHandler<{ body: UpdateAreaDTO }, Promise<{ data: Area }>>(async (event) => {
  const { services } = useCoreModule()

  const { id } = await getValidatedRouterParams(event, z.object({ id: z.string().uuid() }).parse)

  const body = await readValidatedBody(event, updateCompanySchema.parse)
  try {
    await requireAuth(event)
    await authorize(event, crudAbility, event.context.auth.role)

    const data = await services.company.update({ id, company: body })

    return { data, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
