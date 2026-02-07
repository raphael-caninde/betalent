import { sql } from 'kysely'
import { jsonArrayFrom, jsonObjectFrom } from 'kysely/helpers/postgres'
import { weekdayOrder } from '~/server/types/constants/weekday-order.constants'
import { ActionLogEnum } from '~/server/types/enums/action-log.enum'
import { ActivityClassificationEnum } from '~/server/types/enums/activity-classification-enum'
import { ServiceOrderStatusEnum } from '~/server/types/enums/service-order-status.enum'

/**
 * @task auto-rejection
 * @description Suspende automaticamente ordens de serviço críticas planejadas cujo prazo de aprovação expirou, com base no dia da semana configurado em `revalidateUntilWeekday`.
 *
 * Esta tarefa executa, dentro de uma transação, as seguintes ações:
 * - Calcula o dia da semana atual (pt-BR) e o compara com o dia limite definido em `revalidateUntilWeekday` para cada OS.
 * - Localiza ordens de serviço com `activityClassification = ATIVIDADE_CRITICA_PLANEJADA`,
 *   excluindo as que estejam com status `EM_ANDAMENTO`, `FINALIZADA`, `SUSPENSA` ,`PRECISA_DE_REVALIDACAO` ou `AGUARDANDO_ANEXO_DEVOLUCAO`.
 * - Ignora ordens sem `revalidateUntilWeekday` configurado.
 * - Para ordens cujo prazo venceu (diaAtual >= diaLimite), atualiza o status para `SUSPENSA`.
 * - Identifica o passo atual (quando presente) e registra um histórico de rejeição automática
 *   em `serviceOrderStepRejectionHistories`, informando o usuário `system` como responsável.
 * - Registra a ação em `serviceOrderLogs` com o estado anterior e o novo estado.
 * - Notifica por e-mail todos os envolvidos na OS sobre a suspensão e o motivo.
 *
 * @returns Um objeto com a mensagem de sucesso e a lista de ordens processadas (`data`), ou um objeto com `error` descrevendo a falha.
 */

export default defineTask({
  meta: { name: 'auto-rejection', description: 'Automatically reject tasks after a certain period' },
  async run() {
    const db = useDb()
    const { services } = useCoreModule()

    const today = new Date()

    const day = today.toLocaleDateString('pt-BR', { weekday: 'long' })

    try {
      const data = await db.transaction().execute(async (trx) => {
        const serviceOrders = await trx
          .selectFrom('serviceOrders')
          .selectAll('serviceOrders')
          .select((eb) => [
            jsonArrayFrom(
              eb
                .selectFrom('serviceOrderSteps')
                .innerJoin('steps', 'serviceOrderSteps.stepId', 'steps.id')
                .selectAll('serviceOrderSteps')
                .select([
                  jsonObjectFrom(
                    eb
                      .selectFrom('steps')
                      .selectAll('steps')
                      .whereRef('steps.id', '=', sql.ref('serviceOrderSteps.stepId')),
                  ).as('step'),
                ])
                .whereRef('serviceOrderSteps.serviceOrderId', '=', sql.ref('serviceOrders.id'))
                .orderBy('serviceOrderSteps.sequence', 'asc'),
            ).as('serviceOrderSteps'),
          ])
          .where('serviceOrders.activityClassification', '=', ActivityClassificationEnum.ATIVIDADE_CRITICA_PLANEJADA)
          .where((eb) =>
            eb.and([
              eb('serviceOrders.status', '!=', ServiceOrderStatusEnum.EM_ANDAMENTO),
              eb('serviceOrders.status', '!=', ServiceOrderStatusEnum.FINALIZADA),
              eb('serviceOrders.status', '!=', ServiceOrderStatusEnum.SUSPENSA),
              eb('serviceOrders.status', '!=', ServiceOrderStatusEnum.PRECISA_DE_REVALIDACAO),
              eb('serviceOrders.status', '!=', ServiceOrderStatusEnum.AGUARDANDO_ANEXO_DEVOLUCAO),
            ]),
          )
          .execute()

        const systemUser = await trx
          .selectFrom('employees')
          .selectAll()
          .where('name', '=', 'system')
          .executeTakeFirstOrThrow()

        for (const serviceOrder of serviceOrders) {
          const revalidateUntil = serviceOrder.revalidateUntilWeekday
          console.log({ serviceOrderId: serviceOrder.id, revalidateUntil })
          // Converte o dia atual e o limite para números
          const currentDayNum = weekdayOrder[day.toLowerCase()]
          const revalidateDayNum = revalidateUntil ? weekdayOrder[revalidateUntil.toLowerCase()] : null

          if (!revalidateUntil) {
            // Se não há dia de revalidação, pula
            continue
          }

          // Se ainda está dentro do  dia do prazo, não suspende
          if (revalidateDayNum !== null && currentDayNum < revalidateDayNum) {
            continue
          }

          const updatedOrder = await trx
            .updateTable('serviceOrders')
            .set({
              status: ServiceOrderStatusEnum.SUSPENSA,
            })
            .where('id', '=', serviceOrder.id)
            .returningAll()
            .executeTakeFirstOrThrow()

          // Registra o historico da rejeição
          const currentStep = Array.isArray(serviceOrder.serviceOrderSteps)
            ? serviceOrder.serviceOrderSteps.find((step: any) => step.isCurrent)
            : undefined

          await trx
            .insertInto('serviceOrderStepRejectionHistories')
            .values({
              serviceOrderStepId: currentStep.id!,
              rejectedBy: systemUser.id,
              reason: `Rejeição automática: Ordem de serviço suspensa por não ter sido aprovada até meio o dia de ${day}.`,
            })
            .execute()

          await trx
            .insertInto('serviceOrderLogs')
            .values({
              serviceOrderId: serviceOrder.id,
              action: ActionLogEnum.SUSPEND,
              changedByUserId: systemUser.id,
              newValue: updatedOrder,
              previousValue: serviceOrder,
              notes: 'Service order rejected ',
            })
            .execute()

          const emails = await services.serviceOrder.getInvolvedEmails(serviceOrder.id)

          await services.emailService.sendEmail({
            emails,
            subject: 'Ordem de Serviço Suspensa',
            customData: {
              code: serviceOrder.code,
              action: `Ordem de serviço suspensa  às ${new Date().toLocaleString()} : obs: Rejeição automática após o prazo`,
              serviceType: serviceOrder.serviceType,
            },
          })
        }

        return serviceOrders
      })

      return { result: { message: 'Auto-rejection task completed successfully', data } }
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Unknown error' }
    }
  },
})
