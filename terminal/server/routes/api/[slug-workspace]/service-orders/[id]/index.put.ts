import { z } from 'zod'
import type { UpdateServiceOrderDTO } from '~/server/app/core/dto/service-order'
import type { ServiceOrder } from '~/server/app/core/models/service-order-model'
import { handleError } from '~/server/errors/handleError'
import { createServiceOrderAbility } from '~/server/policies/service-order.ability'
import { updateServiceOrderSchema } from '~/utils/schemas/service-order-schema'

export default defineEventHandler<{ body: UpdateServiceOrderDTO }, Promise<{ data: ServiceOrder }>>(async (event) => {
  const { services } = useCoreModule()
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.string().uuid() }).parse)
  const body = await readValidatedBody(event, updateServiceOrderSchema.parse)
  try {
    await requireAuth(event)
    await authorize(event, createServiceOrderAbility, event.context.auth.role)

    await services.serviceOrder.getById(id)
    await services.employee.getById(body.primaryRequesterId)
    await services.employee.getById(body.secondaryRequesterId)
    await Promise.all(body.companies.map((companyId) => services.company.getById(companyId)))
    await services.area.getById(body.areaId)

    const changedByUserId = event.context.auth.user.employeeId

    const { companies, ...bodyWithoutCompanies } = body

    const data = await services.serviceOrder.update({
      changedByUserId,
      serviceOrder: bodyWithoutCompanies,
      serviceOrderId: id,
      companies,
    })

    const emails = await services.serviceOrder.getInvolvedEmails(id)

    await services.emailService.sendEmail({
      emails,
      subject: 'Ordem de Serviço Atualizada',
      customData: {
        code: data.code,
        action: `Ordem de serviço atualizada às ${new Date().toLocaleString()}`,
        serviceType: data.serviceType,
      },
    })

    return { data, statusCode: 200 }
  } catch (err) {
    throw handleError(err)
  }
})
