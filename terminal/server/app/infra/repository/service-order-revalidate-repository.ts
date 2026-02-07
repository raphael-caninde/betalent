import type { initDatabase } from '~/server/database/database'
import { ActionLogEnum } from '~/server/types/enums/action-log.enum'
import type { NewServiceOrderRevalidate } from '../../core/models/service-order-revalidate-model'
import { ServiceOrderStatusEnum } from '~/server/types/enums/service-order-status.enum'



/**
 * Repositório responsável por operações de revalidação de ordem de serviço.
 *
 * Esta classe fornece métodos para criar ou atualizar uma entrada de revalidação,
 * garantindo que o par de revalidações (EMITENTE e REQUISITANTE) para um determinado ciclo
 * seja completado. Quando ambos os tipos estão presentes para o mesmo ciclo, marca o par como completo,
 * atualiza o status da ordem de serviço e registra a ação em log. Se apenas uma revalidação estiver presente,
 * registra um log de revalidação parcial.
 *
 * @observações
 * - Utiliza lógica UPSERT baseada na combinação única de `serviceOrderId`, `cycleIndex` e `type`.
 * - Garante integridade transacional para todas as operações relacionadas.
 * - Atualiza `pairCompletedAt` quando ambos os tipos de revalidação estão presentes para o ciclo.
 * - Registra todas as ações na tabela `serviceOrderLogs`.
 *
 * @param db - Conexão de banco de dados inicializada.
 */
export class ServiceOrderRevalidateRepository {
  constructor(private readonly db: ReturnType<typeof initDatabase>) {}

  async create(serviceOrderRevalidate: NewServiceOrderRevalidate) {
  return await this.db.transaction().execute(async (trx) => {
    // 1) UPSERT pela unique (serviceOrderId, cycleIndex, type)
    const now = new Date();

    const revalidate = await trx
      .insertInto('serviceOrderRevalidates')
      .values(serviceOrderRevalidate)
      .onConflict((oc) =>
        oc
          .columns(['serviceOrderId', 'cycleIndex', 'type'])
          .doUpdateSet({
            employeeId: serviceOrderRevalidate.employeeId,
            signatureUrl: serviceOrderRevalidate.signatureUrl,
            revalidateAt: serviceOrderRevalidate.revalidateAt ?? now.toISOString(),
            updatedAt: now,
          })
      )
      .returningAll()
      .executeTakeFirstOrThrow();

    // 2) Checar se o par está completo para esse ciclo
    const rows = await trx
      .selectFrom('serviceOrderRevalidates')
      .select(['type'])
      .where('serviceOrderId', '=', revalidate.serviceOrderId)
      .where('cycleIndex', '=', revalidate.cycleIndex)
      .execute();

    const hasEmitente = rows.some((r) => r.type === 'EMITENTE');
    const hasRequisitante = rows.some((r) => r.type === 'REQUISITANTE');
    const pairCompleted = hasEmitente && hasRequisitante;

    if (pairCompleted) {
      // 3) Marcar fechamento do par
      await trx
        .updateTable('serviceOrderRevalidates')
        .set({ pairCompletedAt: now })
        .where('serviceOrderId', '=', revalidate.serviceOrderId)
        .where('cycleIndex', '=', revalidate.cycleIndex)
        .where('pairCompletedAt', 'is', null)
        .execute();

      await trx
        .updateTable('serviceOrders')
        .set({ status: ServiceOrderStatusEnum.EM_ANDAMENTO }) // ou outro status específico de "revalidada"
        .where('id', '=', revalidate.serviceOrderId)
        .execute();

      // 5) Log do fechamento (opcional: inclua info do ciclo)
      await trx
        .insertInto('serviceOrderLogs')
        .values({
          serviceOrderId: revalidate.serviceOrderId,
          action: ActionLogEnum.REVALIDATE,
          changedByUserId: revalidate.employeeId,
          newValue: revalidate, // pode serializar + incluir pair info
          notes: `Revalidação fechada (ciclo ${revalidate.cycleIndex})`,
          createdAt: now,
        })
        .execute();
    } else {
      // Log parcial (apenas uma revalidação chegou)
      await trx
        .insertInto('serviceOrderLogs')
        .values({
          serviceOrderId: revalidate.serviceOrderId,
          action: ActionLogEnum.REVALIDATE,
          changedByUserId: revalidate.employeeId,
          newValue: revalidate,
          notes: `Revalidação parcial (${revalidate.type}) no ciclo ${revalidate.cycleIndex}`,
          createdAt: now,
        })
        .execute();
    }

    return { ...revalidate, pairCompleted };
  });
}

}
