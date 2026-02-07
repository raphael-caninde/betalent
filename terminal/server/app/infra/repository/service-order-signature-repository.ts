import type { initDatabase } from '~/server/database/database'
import type { NewServiceOrderSignature } from '../../core/models/service-order-signature-model'
import { ActionLogEnum } from '~/server/types/enums/action-log.enum'

export class ServiceOrderSignatureRepository {
  constructor(private readonly db: ReturnType<typeof initDatabase>) {}

  async create(serviceOrderSignature: NewServiceOrderSignature) {
    return await this.db.transaction().execute(async (trx) => {
      const data = await this.db
        .insertInto('serviceOrderSignatures')
        .values(serviceOrderSignature)
        .returningAll()
        .executeTakeFirstOrThrow()

      await trx
        .insertInto('serviceOrderLogs')
        .values({
          serviceOrderId: data.serviceOrderId,
          action: ActionLogEnum.SIGNATURE,
          changedByUserId: data.employeeId!,
          newValue: data,
          notes: 'Added signature to service order',
        })
        .execute()

      return data
    })
  }
}
