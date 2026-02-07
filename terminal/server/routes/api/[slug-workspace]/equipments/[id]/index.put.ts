import { z } from 'zod/v4'
import type { UpdateEquipmentDTO } from '~/server/app/core/dto/equipment'
import type { Equipment } from '~/server/app/core/models/equipment-model'
import { handleError } from '~/server/errors/handleError'
import { crudAbility } from '~/server/policies/admin.ability'
import { updateEquipmentSchema } from '~/utils/schemas/equipment-schema'

export default defineEventHandler<{ body: UpdateEquipmentDTO }, Promise<{ data: Equipment }>>(async (event) => {
  const { services } = useCoreModule()
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.uuid() }).parse)
  const param = await getValidatedRouterParams(event, z.object({ 'slug-workspace': z.string() }).parse)

  const body = await readValidatedBody(event, updateEquipmentSchema.parse)
  try {
    await requireAuth(event)
    await authorize(event, crudAbility, event.context.auth.role)

    const data = await services.equipament.update({
      id,
      equipment: { code: body.code, name: body.name },
      slug: param['slug-workspace'],
    })

    return { data, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
