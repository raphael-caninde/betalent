import { z } from 'zod/v4'
import type { CompanyDTO } from '~/server/app/core/dto/company'
import type { Company } from '~/server/app/core/models/company-model'
import { handleError } from '~/server/errors/handleError'
import { crudAbility } from '~/server/policies/admin.ability'
import { createCompanySchema } from '~/utils/schemas/company-schema'

export default defineEventHandler<{ body: CompanyDTO }, Promise<{ data: Company }>>(async (event) => {
  const { services } = useCoreModule()
  const body = await readValidatedBody(event, createCompanySchema.parse)
  const param = await getValidatedRouterParams(event, z.object({ 'slug-workspace': z.string() }).parse)

  try {
    await requireAuth(event)
    await authorize(event, crudAbility, event.context.auth.role)

    const workspace = await services.workspace.getBySlug(param['slug-workspace'])

    const data = await services.company.create({ ...body, workspaceId: workspace.id })

    return { data, statusCode: 201 }
  } catch (err) {
    throw handleError(err)
  }
})
