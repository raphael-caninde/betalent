import { expect, test } from 'vitest'
import type { CreateMessageSchema } from '../../../src/index.js'
import { hermesDb } from '../../util/databases.js'
import { testServices } from '../../util/setup.js'
import { createMessageBaseTest } from './base.js'

test('delete message', async () => {
  const services = testServices('delete message')
  const { ownerId, whatsappInstanceAllocationId } = await createMessageBaseTest()

  const createMessagePayload: CreateMessageSchema = {
    mode: 'individual',
    platform: 'whatsapp',
    whatsappInstanceAllocationId: whatsappInstanceAllocationId,
    service: 'broadcast',
    contents: [
      {
        content: 'TEST Text {name} {email}',
        format: 'text',
        order: 0,
      },
    ],
  }

  const message = await services.messages.createMessage(createMessagePayload, ownerId)
  const isDeleted = await services.messages.deleteMessage(message.id, ownerId)
  expect(isDeleted).toBe(true)

  const dbMessageAfterDelete = await hermesDb
    .selectFrom('Messages')
    .where('id', '=', message.id)
    .select('id')
    .executeTakeFirst()

  expect(dbMessageAfterDelete).toBe(undefined)

  const dbMessageContentAfterDelete = await hermesDb
    .selectFrom('MessageContents')
    .where('messageId', '=', message.id)
    .select('id')
    .execute()

  expect(dbMessageContentAfterDelete).toHaveLength(0)
})
