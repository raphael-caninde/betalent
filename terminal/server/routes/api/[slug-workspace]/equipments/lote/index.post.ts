import { z } from 'zod/v4'
import type { EquipmentDTO } from '~/server/app/core/dto/equipment'
import type { Equipment } from '~/server/app/core/models/equipment-model'
import { handleError } from '~/server/errors/handleError'
import { crudAbility } from '~/server/policies/admin.ability'
import { createEquipmentSchemaLote } from '~/utils/schemas/equipment-schema'

export default defineEventHandler<{ body: EquipmentDTO }, Promise<{ data: Equipment [] }>>(async (event) => {
  const { services } = useCoreModule()
  const body = await readValidatedBody(event, createEquipmentSchemaLote.parse)
  const param = await getValidatedRouterParams(event, z.object({ 'slug-workspace': z.string() }).parse)

  try {
    await requireAuth(event)
    const { role } = event.context.auth
    await authorize(event, crudAbility, role)

    const workspace = await services.workspace.getBySlug(param['slug-workspace'])

    const data = []
    for (const equipment of body.equipments) {
      const created = await services.equipament.create({
      equipment: {
        workspaceId: workspace.id,
        ...equipment,
      },
      islote: true,
      })
      data.push(created)
    }

    return { data, statusCode: 201 }
  } catch (err) {
    throw handleError(err)
  }
})
