import type { ServiceEquipmentDTO } from '~/server/app/core/dto/service-order-equipment'
import { handleError } from '~/server/errors/handleError'
import { addEquipmentInOrderAbility } from '~/server/policies/service-order.ability'
import { createServiceOrderEquipmentSchema } from '~/utils/schemas/service-order-equipment-schema'

export default defineEventHandler<{ body: ServiceEquipmentDTO }, Promise<{ message: string }>>(async (event) => {
  const { services } = useCoreModule()
  const body = await readValidatedBody(event, createServiceOrderEquipmentSchema.parse)

  try {
    await requireAuth(event)
    const { role } = event.context.auth
    await authorize(event, addEquipmentInOrderAbility, role)

    await services.serviceOrder.getById(body.serviceOrderId)

    await Promise.all(body.equipmentIds.map((equipmentId: string) => services.equipament.getById(equipmentId)))

    const insertableServiceOrderEquipments = body.equipmentIds.map((equipmentId) => ({
      serviceOrderId: body.serviceOrderId,
      equipmentId,
    }))

    await services.serviceOrderEquipment.createMany(insertableServiceOrderEquipments)

    return { message: 'Equipments added to service order successfully.', statusCode: 201 }
  } catch (err) {
    throw handleError(err)
  }
})
