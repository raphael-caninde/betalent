import { expect, test } from 'vitest'
import type { CreateMessageSchema } from '../../../src/index.js'
import { testServices } from '../../util/setup.js'
import { createMessageBaseTest } from './base.js'

test('clone message', async () => {
  const services = testServices('clone message')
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
  const clonedMessage = await services.messages.cloneMessage(message.id, ownerId)

  expect(clonedMessage.id).not.toEqual(message.id)
  expect(clonedMessage.ownerId).toEqual(ownerId)
  expect(clonedMessage.mode).toEqual(message.mode)
  expect(clonedMessage.platform).toEqual(message.platform)
  expect(clonedMessage.service).toEqual(message.service)
  expect(clonedMessage.leadIds).toEqual(message.leadIds)
  expect(clonedMessage.whatsappInstanceAllocationId).toEqual(message.whatsappInstanceAllocationId)
  expect(clonedMessage.createdAt).not.toEqual(message.createdAt)
  expect(clonedMessage.contents[0]?.content).toEqual(message.contents[0]?.content)
  expect(clonedMessage.contents[0]?.id).not.equals(message.contents[0]?.id)

  expect(clonedMessage.lastSentAt).toBeNull()

  const dbClonedMessage = await services.messages.getMessageById(clonedMessage.id, ownerId)

  expect(dbClonedMessage).toEqual(clonedMessage)
})
