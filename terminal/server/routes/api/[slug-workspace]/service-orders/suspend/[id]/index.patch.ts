import { z } from 'zod'
import type { UpdateServiceOrderDTO } from '~/server/app/core/dto/service-order'
import { handleError } from '~/server/errors/handleError'
import { createServiceOrderAbility } from '~/server/policies/service-order.ability'
import { ServiceOrderStatusEnum } from '~/server/types/enums/service-order-status.enum'

export default defineEventHandler<{ body: UpdateServiceOrderDTO }, Promise<{ message: string }>>(async (event) => {
  const { services } = useCoreModule()
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.string().uuid(), option: z.boolean() }).parse)

  try {
    await requireAuth(event)
    await authorize(event, createServiceOrderAbility, event.context.auth.role)

    const serviceOrder = await services.serviceOrder.getById(id)

    serviceOrder.status = ServiceOrderStatusEnum.SUSPENSA

    const changedByUserId = event.context.auth.user.employeeId

    await services.serviceOrder.update({ changedByUserId, serviceOrder, serviceOrderId: id })

    const emails = await services.serviceOrder.getInvolvedEmails(serviceOrder.id)

    await services.emailService.sendEmail({
      emails,
      subject: 'Ordem de Serviço Suspensa',
      customData: {
        code: serviceOrder.code,
        action: `Ordem de serviço suspensa às ${new Date().toLocaleString()}`,
        serviceType: serviceOrder.serviceType,
      },
    })

    return { message: 'Service order suspended successfully.', statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
