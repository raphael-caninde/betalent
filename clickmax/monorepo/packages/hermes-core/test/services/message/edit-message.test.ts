import { expect, test } from 'vitest'
import type { CreateMessageSchema, EditMessageSchema } from '../../../src/index.js'
import { hermesDb } from '../../util/databases.js'
import { createFakeLeads } from '../../util/leads.js'
import { testServices } from '../../util/setup.js'
import { createMessageBaseTest } from './base.js'

test('edit message name and leadIds', async () => {
  const services = testServices('edit message name and leadIds')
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
      {
        content: 'TEST Text22 {name} {email}',
        format: 'text',
        order: 1,
      },
    ],
  }
  const message = await services.messages.createMessage(createMessagePayload, ownerId)

  const editMessagePayload: EditMessageSchema = {
    name: 'differentMessageName',
    leadIds: [editedLead!.id],
  }

  const isEdited = await services.messages.editMessage(message.id, editMessagePayload, ownerId)
  expect(isEdited).toBe(true)

  const dbMessage = await hermesDb
    .selectFrom('Messages')
    .where('id', '=', message.id)
    .where('ownerId', '=', ownerId)
    .select(['id', 'name', 'leadIds'])
    .executeTakeFirstOrThrow()

  expect(dbMessage.name).not.toEqual(createMessagePayload.name)
  expect(dbMessage.name).toEqual(editMessagePayload.name)
  expect(dbMessage.leadIds[0]).not.equals(initialLead!.id)
  expect(dbMessage.leadIds[0]).equals(editedLead!.id)
})

test('edit message to newWhatsappInstanceAllocationId', async () => {
  const services = testServices('edit message to newWhatsappInstanceAllocationId')
  const { ownerId, whatsappInstanceAllocationId } = await createMessageBaseTest()
  const { whatsappInstanceAllocationId: newWhatsappInstanceAllocationId } =
    await createMessageBaseTest()

  const createMessagePayload: CreateMessageSchema = {
    name: 'initialMessageName',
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

  const editMessagePayload: EditMessageSchema = {
    whatsappInstanceAllocationId: newWhatsappInstanceAllocationId,
  }

  const isEdited = await services.messages.editMessage(message.id, editMessagePayload, ownerId)
  expect(isEdited).toBe(true)

  const dbMessage = await hermesDb
    .selectFrom('Messages')
    .where('id', '=', message.id)
    .where('ownerId', '=', ownerId)
    .select(['id', 'whatsappInstanceAllocationId'])
    .executeTakeFirstOrThrow()

  expect(dbMessage.whatsappInstanceAllocationId).not.equals(whatsappInstanceAllocationId)
  expect(dbMessage.whatsappInstanceAllocationId).equals(newWhatsappInstanceAllocationId)
})
