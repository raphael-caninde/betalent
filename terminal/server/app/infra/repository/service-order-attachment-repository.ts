import type { initDatabase } from '~/server/database/database'
import type { NewServiceOrderAttachment } from '../../core/models/service-order-attachment-model'
import { ActionLogEnum } from '~/server/types/enums/action-log.enum'

export class ServiceOrderAttachmentRepository {
  constructor(private readonly db: ReturnType<typeof initDatabase>) {}

  async create(params: { serviceOrderAttachment: NewServiceOrderAttachment; changedByUserId: string }) {
    const { serviceOrderAttachment, changedByUserId } = params
    return await this.db.transaction().execute(async (trx) => {
      const data = await this.db
        .insertInto('serviceOrderAttachments')
        .values(serviceOrderAttachment)
        .returningAll()
        .executeTakeFirstOrThrow()

      await trx
        .insertInto('serviceOrderLogs')
        .values({
          serviceOrderId: data.serviceOrderId,
          action: ActionLogEnum.ADD_ATTACHMENT,
          changedByUserId,
          newValue: data,
          notes: 'Added Attachment to service order',
        })
        .execute()

      return data
    })
  }

  async delete(params: { attachmentId: string; changedByUserId: string }) {
    const { attachmentId, changedByUserId } = params

    await this.db.transaction().execute(async (trx) => {
      const previousValue = await trx
        .selectFrom('serviceOrderAttachments')
        .selectAll()
        .where('id', '=', attachmentId)
        .executeTakeFirstOrThrow()

      const deleted = await trx
        .deleteFrom('serviceOrderAttachments')
        .where('id', '=', attachmentId)
        .returningAll()
        .executeTakeFirstOrThrow()

      await trx
        .insertInto('serviceOrderLogs')
        .values({
          serviceOrderId: deleted.serviceOrderId,
          action: ActionLogEnum.REMOVE_ATTACHMENT,
          changedByUserId,
          previousValue,
          notes: 'Removed attachment from service order',
        })
        .execute()
    })
  }

  async getById(id: string) {
    return await this.db
      .selectFrom('serviceOrderAttachments')
      .where('id', '=', id)
      .where('deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()
  }
}
