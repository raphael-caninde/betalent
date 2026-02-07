import type { ServiceOrderQuestionAnswerDTO } from '~/server/app/core/dto/service-order-question-answer'
import { handleError } from '~/server/errors/handleError'
import { checkDocExpiryAbility } from '~/server/policies/employee.ability'
import { questionAnswerAbility } from '~/server/policies/questionAnswer.ability'
import { ServiceOrderStatusEnum } from '~/server/types/enums/service-order-status.enum'
import { ServiceOrderQuestionAnswerBatchSchema } from '~/utils/schemas/service-order-question-answer-chema'

export default defineEventHandler<{ body: ServiceOrderQuestionAnswerDTO }, Promise<{ message: string }>>(
  async (event) => {
    const { services } = useCoreModule()
    const body = await readValidatedBody(event, ServiceOrderQuestionAnswerBatchSchema.parse)

    const { serviceOrderId, questionAnswers } = body

    try {
      await requireAuth(event)
      const { role, isDocumentValid } = event.context.auth
      const answerBy = event.context.auth.user.employeeId

      const serviceOrder = await services.serviceOrder.getById(serviceOrderId)

      if (serviceOrder.status === ServiceOrderStatusEnum.SUSPENSA) {
        throw new Error('A ordem de serviço está suspensa e não pode ser respondida ou aprovada.')
      }

      const emails = await services.serviceOrder.getInvolvedEmails(serviceOrder.id)

      if (questionAnswers.length > 0) {
        await Promise.all([
          ...questionAnswers.map(async (answer) => {
            const existingAnswer = await services.serviceOrderQuestionAnswer.getById(answer.id)
            const question = await services.question.getById(existingAnswer.questionId)
            // await authorize(event, questionAnswerAbility, role, question.sectionType)
          }),
        ])

        await services.serviceOrderQuestionAnswer.questionAnswer(answerBy, body)
        await services.actionHandlerService.handle({
          data: body,
          serviceOrderId,
          createdBy: answerBy,
        })

        services.emailService.sendEmail({
          emails,
          subject: 'Novas informações da Ordem de Serviço preenchida',
          customData: {
            code: serviceOrder.code,
            action: `Preenchida às ${new Date().toLocaleString()}`,
            serviceType: serviceOrder.serviceType,
          },
        })
      }

      const blockedStatuses = [
        ServiceOrderStatusEnum.EM_ANDAMENTO,
        ServiceOrderStatusEnum.PRECISA_DE_REVALIDACAO,
        ServiceOrderStatusEnum.SUSPENSA,
        ServiceOrderStatusEnum.AGUARDANDO_ANEXO_DEVOLUCAO,
        ServiceOrderStatusEnum.FINALIZADA,
      ]

      const currentStatus = serviceOrder.status as ServiceOrderStatusEnum
      // caso for espaço confinado não deve aprovar
      if (!blockedStatuses.includes(currentStatus) && !body.isConfinedSpace) {
        await services.serviceOrder.approveStep({
          serviceOrderId,
          approvedBy: answerBy,
        })

        await services.emailService.sendEmail({
          emails,
          subject: 'Ordem de Serviço Aprovada',
          customData: {
            code: serviceOrder.code,
            action: `Aprovada às ${new Date().toLocaleString()}`,
            serviceType: serviceOrder.serviceType,
          },
        })
      }

      return { statusCode: 200, message: 'Respostas registradas com sucesso.' }
    } catch (err) {
      throw handleError(err)
    }
  },
)
