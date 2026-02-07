import { z } from 'zod'
import type { UpdateObservationDTO } from '~/server/app/core/dto/observation'
import type { ServiceOrderObservation } from '~/server/app/core/models/service-order-observation-model'
import { handleError } from '~/server/errors/handleError'
import { modifyIfCreatorAbility } from '~/server/policies/admin.ability'
import { updateObservationsSchema } from '~/utils/schemas/observation-schema'

export default defineEventHandler<{ body: UpdateObservationDTO }, Promise<{ data: ServiceOrderObservation }>>(
  async (event) => {
    const { services } = useCoreModule()
    const { id } = await getValidatedRouterParams(event, z.object({ id: z.string().uuid() }).parse)
    const body = await readValidatedBody(event, updateObservationsSchema.parse)
    try {
      await requireAuth(event)

      const observation = await services.serviceOrderObservation.getById(id)

      await authorize(event, modifyIfCreatorAbility, observation.createdBy)

      const data = await services.serviceOrderObservation.update({
        id,
        updateObservation: { description: body.description },
      })

      return { data, statusCode: 200 }
    } catch (err) {
      throw handleError(err)
    }
  },
)
