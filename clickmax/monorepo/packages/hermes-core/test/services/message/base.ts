import { randomUUID } from 'node:crypto'
import { mockSchema } from '@clickmax/models/base'
import { RegisterWhatsAppInstanceSchema } from '../../../src/index.js'
import { hermesDb } from '../../util/databases.js'

export async function createMessageBaseTest() {
  const ownerId = randomUUID()

  const whatsappInstance = await hermesDb
    .insertInto('WhatsAppInstances')
    .values({ ...mockSchema(RegisterWhatsAppInstanceSchema) })
    .returningAll()
    .executeTakeFirstOrThrow()

  const whatsappInstanceAllocation = await hermesDb
    .insertInto('WhatsAppInstanceAllocations')
    .values({
      instanceId: whatsappInstance.id,
      ownerId,
      phoneNumber: '1234567890',
    })
    .returningAll()
    .executeTakeFirstOrThrow()

  return {
    ownerId,
    whatsappInstanceAllocationId: whatsappInstanceAllocation.id,
  }
}
