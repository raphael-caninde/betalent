import { expect, test } from 'vitest'
import type { CreateMessageSchema, UpsertMessageContentSchema } from '../../../src/index.js'
import { createFakeLeads } from '../../util/leads.js'
import { testServices } from '../../util/setup.js'
import { createMessageBaseTest } from './base.js'

test('edit message content', async () => {
  const services = testServices('edit message content')
  const { ownerId, whatsappInstanceAllocationId } = await createMessageBaseTest()
  const [initialLead] = await createFakeLeads(ownerId)

  const createMessagePayload: CreateMessageSchema = {
    name: 'initialMessageName',
    mode: 'individual',
    platform: 'whatsapp',
    whatsappInstanceAllocationId: whatsappInstanceAllocationId,
    leadIds: [initialLead!.id],
    service: 'broadcast',
    contents: [
      {
        content: 'initial-content-1',
        format: 'text',
        order: 0,
      },
    ],
  }

  const upsertMessageContentPayload: UpsertMessageContentSchema = {
    platform: 'whatsapp',
    contents: [
      {
        content: 'edited-content-1',
        format: 'text',
        order: 0,
      },
      {
        content: 'edited-content-2',
        format: 'text',
        order: 1,
      },
    ],
  }

  const message = await services.messages.createMessage(createMessagePayload, ownerId)
  const isEdited = await services.messages.upsertMessageContents(
    message.id,
    upsertMessageContentPayload,
    ownerId,
  )
  expect(isEdited).toBe(true)

  const messageEdited = await services.messages.getMessageById(message.id, ownerId)
  expect(messageEdited.platform).toEqual(createMessagePayload.platform)
  expect(messageEdited.platform).toEqual(upsertMessageContentPayload.platform)
  expect(messageEdited.contents[0]?.content).not.toEqual(createMessagePayload.contents[0]?.content)
  expect(messageEdited.contents[0]?.content).toEqual(
    upsertMessageContentPayload.contents[0]?.content,
  )
  expect(messageEdited.contents[1]?.content).toEqual(
    upsertMessageContentPayload.contents[1]?.content,
  )
  expect(messageEdited.contents).toHaveLength(2)
})

test('edit message content with wrong payload', async () => {
  const services = testServices('edit message content with wrong payload')
  const { ownerId, whatsappInstanceAllocationId } = await createMessageBaseTest()
  const [initialLead] = await createFakeLeads(ownerId)

  const createMessagePayload: CreateMessageSchema = {
    name: 'initialMessageName',
    mode: 'individual',
    platform: 'whatsapp',
    whatsappInstanceAllocationId: whatsappInstanceAllocationId,
    leadIds: [initialLead!.id],
    service: 'broadcast',
    contents: [
      {
        content: 'initial-content-1',
        format: 'text',
        order: 0,
      },
    ],
  }

  const upsertMessageContentPayload: UpsertMessageContentSchema = {
    platform: 'email',
    contents: [
      {
        content: 'edited-content-1',
        format: 'text',
        // filename does not exist on WhatsappMEssageContent
        fileName: 'file-name',
      },
    ],
  }

  const message = await services.messages.createMessage(createMessagePayload, ownerId)
  // should throw
  const result = services.messages.upsertMessageContents(
    message.id,
    upsertMessageContentPayload,
    ownerId,
  )
  await expect(result).rejects.toThrow()
})
