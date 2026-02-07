import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import { hermesDb } from '../../util/databases.js'
import { createFakeLeads } from '../../util/leads.js'
import { testServices } from '../../util/setup.js'
import { createMessageBaseTest } from './base.js'

test('get message engagement by id', async () => {
  const services = testServices('get message engagement by id')
  const { ownerId } = await createMessageBaseTest()

  // Criar uma assinatura de email válida primeiro
  const emailSenderSignature = await hermesDb
    .insertInto('EmailSenderSignatures')
    .values({
      emailAddress: 'test@example.com',
      name: 'Test Signature',
      domain: 'example.com',
      confirmed: true,
      ownerId,
      postmarkId: 12345,
    })
    .returningAll()
    .executeTakeFirstOrThrow()

  // Criar uma mensagem de email
  const emailMessage = await services.messages.createMessage(
    {
      name: 'Test Email Message',
      mode: 'individual',
      platform: 'email',
      service: 'broadcast',
      emailStreamType: 'broadcasts',
      emailSubject: 'Test Subject',
      emailSenderSignatureId: emailSenderSignature.id,
      contents: [
        {
          content: 'Test email content',
          format: 'text',
        },
      ],
      leadIds: [],
      listIds: [],
    },
    ownerId,
  )

  const leads = await createFakeLeads(ownerId)

  // Criar algumas instâncias de mensagem para simular métricas
  await hermesDb
    .insertInto('MessageInstances')
    .values([
      {
        messageId: emailMessage.id,
        leadId: leads[0]!.id,
        jobId: randomUUID(),
        status: 'sent',
        sentAt: new Date(),
      },
      {
        messageId: emailMessage.id,
        leadId: leads[1]!.id,
        jobId: randomUUID(),
        status: 'visualized',
        sentAt: new Date(),
        visualizedAt: new Date(),
        clickedAt: new Date(),
      },
      {
        messageId: emailMessage.id,
        leadId: leads[2]!.id,
        jobId: randomUUID(),
        status: 'visualized',
        sentAt: new Date(),
        visualizedAt: new Date(),
        clickedAt: new Date(),
      },
      {
        messageId: emailMessage.id,
        leadId: leads[3]!.id,
        jobId: randomUUID(),
        status: 'visualized',
        sentAt: new Date(),
        visualizedAt: new Date(),
        clickedAt: new Date(),
      },
      {
        messageId: emailMessage.id,
        leadId: leads[4]!.id,
        jobId: randomUUID(),
        status: 'visualized',
        sentAt: new Date(),
        visualizedAt: new Date(),
      },
      {
        messageId: emailMessage.id,
        leadId: leads[5]!.id,
        jobId: randomUUID(),
        status: 'failed',
        emailFailedStatus: 'HardBounce',
        failedAt: new Date(),
      },
      {
        messageId: emailMessage.id,
        leadId: leads[6]!.id,
        jobId: randomUUID(),
        status: 'failed',
        emailFailedStatus: 'HardBounce',
        failedAt: new Date(),
      },
      {
        messageId: emailMessage.id,
        leadId: leads[7]!.id,
        jobId: randomUUID(),
        status: 'sent',
        sentAt: new Date(),
      },
      {
        messageId: emailMessage.id,
        leadId: leads[8]!.id,
        jobId: randomUUID(),
        status: 'sent',
        sentAt: new Date(),
      },
      {
        messageId: emailMessage.id,
        leadId: leads[9]!.id,
        jobId: randomUUID(),
        status: 'sent',
        sentAt: new Date(),
      },
    ])
    .execute()

  const engagement = await services.messages.getMessageEngagementById(emailMessage.id, ownerId)

  expect(engagement.total).toBe(8)

  expect(engagement.tabs.recipients.count).toBe(8)
  expect(engagement.tabs.recipients.contacts).toHaveLength(6)

  expect(engagement.tabs.opened.count).toBe(4)
  expect(engagement.tabs.opened.contacts).toHaveLength(4)

  expect(engagement.tabs.notOpened.count).toBe(4)
  expect(engagement.tabs.notOpened.contacts).toHaveLength(4)

  expect(engagement.tabs.clicked.count).toBe(3)
  expect(engagement.tabs.clicked.contacts).toHaveLength(3)

  expect(engagement.tabs.notClicked.count).toBe(1)
  expect(engagement.tabs.notClicked.contacts).toHaveLength(1)

  expect(engagement.tabs.failures.count).toBe(2)
  expect(engagement.tabs.failures.contacts).toHaveLength(2)
})
