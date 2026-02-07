import { expect, test } from 'vitest'
import type { CreateMessageSchema } from '../../../src/index.js'
import { testServices } from '../../util/setup.js'
import { createMessageBaseTest } from './base.js'

test('get message by id', async () => {
  const services = testServices('get message by id')
  const { ownerId, whatsappInstanceAllocationId } = await createMessageBaseTest()

  const createMessagePayload: CreateMessageSchema = {
    name: 'initialMessageName',
    mode: 'individual',
    leadIds: [],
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
  const messageById = await services.messages.getMessageById(message.id, ownerId)
  expect(messageById.name).toEqual(createMessagePayload.name)
  expect(messageById.mode).toEqual(createMessagePayload.mode)
  expect(messageById.platform).toEqual(createMessagePayload.platform)
  expect(messageById.service).toEqual(createMessagePayload.service)
  expect(messageById.leadIds).toEqual(createMessagePayload.leadIds)
  expect(messageById.contents).toHaveLength(1)
  expect(messageById.contents[0]?.content).toEqual(createMessagePayload.contents[0]?.content)
  expect(messageById.whatsappInstanceAllocationId).toEqual(
    createMessagePayload.whatsappInstanceAllocationId,
  )

  expect(messageById).toEqual(message)
})
