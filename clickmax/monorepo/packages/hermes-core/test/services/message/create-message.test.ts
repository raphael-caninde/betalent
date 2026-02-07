import { expect, test } from 'vitest'
import type { CreateMessageSchema } from '../../../src/index.js'
import { hermesDb } from '../../util/databases.js'
import { testServices } from '../../util/setup.js'
import { createMessageBaseTest } from './base.js'

test('create message', async () => {
  const services = testServices('create message')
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
      {
        content: 'TEST Text22 {name} {email}',
        format: 'text',
        order: 1,
      },
    ],
  }

  const message = await services.messages.createMessage(createMessagePayload, ownerId)

  const dbMessage = await hermesDb
    .selectFrom('Messages')
    .where('id', '=', message.id)
    .select('id')
    .executeTakeFirstOrThrow()

  expect(dbMessage.id).toBe(message.id)

  const dbMessageContent = await hermesDb
    .selectFrom('MessageContents')
    .where('messageId', '=', message.id)
    .select('id')
    .execute()

  expect(dbMessageContent).toHaveLength(2)
})
