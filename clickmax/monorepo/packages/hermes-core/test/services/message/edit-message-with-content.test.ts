import { expect, test } from 'vitest'
import type { CreateMessageSchema, EditMessageWithContentsSchema } from '../../../src/index.js'
import { createFakeLeads } from '../../util/leads.js'
import { testServices } from '../../util/setup.js'
import { createMessageBaseTest } from './base.js'

test('edit message with contents', async () => {
  const services = testServices('edit message with contents')
  const { ownerId, whatsappInstanceAllocationId } = await createMessageBaseTest()
  const [initialLead, editedLead] = await createFakeLeads(ownerId)

  const createMessagePayload: CreateMessageSchema = {
    name: 'initialMessageName',
    mode: 'individual',
    platform: 'whatsapp',
    whatsappInstanceAllocationId: whatsappInstanceAllocationId,
    leadIds: [initialLead!.id],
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

  const editMessagePayload: EditMessageWithContentsSchema = {
    message: {
      name: 'differentMessageName',
      leadIds: [editedLead!.id],
    },
    contents: {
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
    },
  }

  const isEdited = await services.messages.editMessageWithContents(
    message.id,
    editMessagePayload,
    ownerId,
  )
  expect(isEdited).toBe(true)

  const messageEdited = await services.messages.getMessageById(message.id, ownerId)

  expect(messageEdited.name).not.toEqual(createMessagePayload.name)
  expect(messageEdited.name).toEqual(editMessagePayload.message.name)
  expect(messageEdited.leadIds[0]).not.equals(initialLead!.id)
  expect(messageEdited.leadIds[0]).equals(editedLead!.id)
  expect(messageEdited.platform).toEqual(createMessagePayload.platform)
  expect(messageEdited.platform).toEqual(editMessagePayload.contents.platform)
  expect(messageEdited.contents[0]?.content).not.toEqual(createMessagePayload.contents[0]?.content)
  expect(messageEdited.contents[0]?.content).toEqual(
    editMessagePayload.contents.contents[0]?.content,
  )
  expect(messageEdited.contents[1]?.content).toEqual(
    editMessagePayload.contents.contents[1]?.content,
  )
  expect(messageEdited.contents).toHaveLength(2)
})
