import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import type { CreateMessageSchema } from '../../../src/index.js'
import { hermesDb } from '../../util/databases.js'
import { testServices } from '../../util/setup.js'
import { createMessageBaseTest } from './base.js'

test('list message', async () => {
  const services = testServices('list message')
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

  const beforeCreateListMessage = await services.messages.listMessages(
    { page: 1, perPage: 10, orderBy: 'createdAt', orderByMode: 'desc' },
    ownerId,
  )
  expect(beforeCreateListMessage.meta.countItens).toEqual(0)

  await Promise.all([
    services.messages.createMessage(createMessagePayload, ownerId),
    services.messages.createMessage(createMessagePayload, ownerId),
    services.messages.createMessage(createMessagePayload, ownerId),
  ])

  const listMessages = await services.messages.listMessages(
    { page: 1, perPage: 10, orderBy: 'createdAt', orderByMode: 'desc' },
    ownerId,
  )

  expect(listMessages.meta.countItens).toEqual(3)
  expect(listMessages.data?.[0]?.name).toEqual(createMessagePayload.name)
  expect(listMessages.data?.[0]?.mode).toEqual(createMessagePayload.mode)
  expect(listMessages.data?.[0]?.platform).toEqual(createMessagePayload.platform)
  expect(listMessages.data?.[0]?.service).toEqual(createMessagePayload.service)
})

test('list message with email metrics', async () => {
  const services = testServices('list message with email metrics')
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

  // Criar algumas instâncias de mensagem para simular métricas
  const leadId = randomUUID()
  await hermesDb
    .insertInto('MessageInstances')
    .values([
      {
        messageId: emailMessage.id,
        leadId,
        jobId: randomUUID(),
        status: 'sent',
        sentAt: new Date(),
      },
      {
        messageId: emailMessage.id,
        leadId: randomUUID(),
        jobId: randomUUID(),
        status: 'visualized',
        sentAt: new Date(),
        visualizedAt: new Date(),
        clickedAt: new Date(),
      },
      {
        messageId: emailMessage.id,
        leadId: randomUUID(),
        jobId: randomUUID(),
        status: 'failed',
        emailFailedStatus: 'HardBounce',
        failedAt: new Date(),
      },
    ])
    .execute()

  const listMessages = await services.messages.listMessages(
    { page: 1, perPage: 10, orderBy: 'createdAt', orderByMode: 'desc' },
    ownerId,
  )

  const emailMessageWithMetrics = listMessages.data.find((msg) => msg.platform === 'email') as any

  expect(emailMessageWithMetrics).toBeDefined()
  expect(emailMessageWithMetrics?.metrics).toBeDefined()
  expect(emailMessageWithMetrics?.metrics?.sentCount).toBe(2)
  expect(emailMessageWithMetrics?.metrics?.openCount).toBe(1)
  expect(emailMessageWithMetrics?.metrics?.clickCount).toBe(1)
  expect(emailMessageWithMetrics?.metrics?.bounceCount).toBe(1)
  expect(emailMessageWithMetrics?.metrics?.status).toBe('sent')
})

test('list message with mixed platforms', async () => {
  const services = testServices('list message with mixed platforms')
  const { ownerId, whatsappInstanceAllocationId } = await createMessageBaseTest()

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

  // Criar mensagens de diferentes plataformas
  const [emailMessage] = await Promise.all([
    services.messages.createMessage(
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
    ),

    services.messages.createMessage(
      {
        name: 'Test WhatsApp Message',
        mode: 'individual',
        platform: 'whatsapp',
        service: 'broadcast',
        whatsappInstanceAllocationId,
        contents: [
          {
            content: 'Test WhatsApp content',
            format: 'text',
            order: 0,
          },
        ],
        leadIds: [],
      },
      ownerId,
    ),
  ])

  // Criar instâncias para a mensagem de email
  await hermesDb
    .insertInto('MessageInstances')
    .values({
      messageId: emailMessage.id,
      leadId: randomUUID(),
      jobId: randomUUID(),
      status: 'sent',
      sentAt: new Date(),
    })
    .execute()

  const listMessages = await services.messages.listMessages(
    { page: 1, perPage: 10, orderBy: 'createdAt', orderByMode: 'desc' },
    ownerId,
  )

  expect(listMessages.meta.countItens).toEqual(2)

  const emailMessageResult = listMessages.data.find((msg) => msg.platform === 'email') as any

  // Verificar que apenas mensagens de email têm métricas
  expect(emailMessageResult?.metrics).toBeDefined()

  // Verificar métricas da mensagem de email
  expect(emailMessageResult?.metrics?.sentCount).toBe(1)
  expect(emailMessageResult?.metrics?.openCount).toBe(0)
  expect(emailMessageResult?.metrics?.clickCount).toBe(0)
  expect(emailMessageResult?.metrics?.bounceCount).toBe(0)
  expect(emailMessageResult?.metrics?.status).toBe('sent')
})

test('list message with comprehensive email metrics', async () => {
  const services = testServices('list message with comprehensive email metrics')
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
      name: 'Comprehensive Email Metrics Test',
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

  // Criar instâncias de mensagem cobrindo todos os cenários de métricas
  await hermesDb
    .insertInto('MessageInstances')
    .values([
      // 1. Email enviado mas não visualizado nem clicado
      {
        messageId: emailMessage.id,
        leadId: randomUUID(),
        jobId: randomUUID(),
        status: 'sent',
        sentAt: new Date('2024-01-01T10:00:00Z'),
      },
      // 2. Email enviado e visualizado mas não clicado
      {
        messageId: emailMessage.id,
        leadId: randomUUID(),
        jobId: randomUUID(),
        status: 'visualized',
        sentAt: new Date('2024-01-01T10:01:00Z'),
        visualizedAt: new Date('2024-01-01T10:05:00Z'),
      },
      // 3. Email enviado, visualizado e clicado
      {
        messageId: emailMessage.id,
        leadId: randomUUID(),
        jobId: randomUUID(),
        status: 'visualized',
        sentAt: new Date('2024-01-01T10:02:00Z'),
        visualizedAt: new Date('2024-01-01T10:06:00Z'),
        clickedAt: new Date('2024-01-01T10:10:00Z'),
      },
      // 4. Email enviado e clicado mas não visualizado (cenário raro mas possível)
      {
        messageId: emailMessage.id,
        leadId: randomUUID(),
        jobId: randomUUID(),
        status: 'sent',
        sentAt: new Date('2024-01-01T10:03:00Z'),
        clickedAt: new Date('2024-01-01T10:11:00Z'),
      },
      // 5. Email que falhou (bounce)
      {
        messageId: emailMessage.id,
        leadId: randomUUID(),
        jobId: randomUUID(),
        status: 'failed',
        emailFailedStatus: 'HardBounce',
        failedAt: new Date('2024-01-01T10:04:00Z'),
      },
      // 6. Email agendado (queued)
      {
        messageId: emailMessage.id,
        leadId: randomUUID(),
        jobId: randomUUID(),
        status: 'queued',
      },
      // 7. Email com soft bounce
      {
        messageId: emailMessage.id,
        leadId: randomUUID(),
        jobId: randomUUID(),
        status: 'failed',
        emailFailedStatus: 'SoftBounce',
        failedAt: new Date('2024-01-01T10:05:00Z'),
      },
      // 8. Email enviado com spam report
      {
        messageId: emailMessage.id,
        leadId: randomUUID(),
        jobId: randomUUID(),
        status: 'failed',
        emailFailedStatus: 'SpamNotification',
        failedAt: new Date('2024-01-01T10:06:00Z'),
      },
    ])
    .execute()

  const listMessages = await services.messages.listMessages(
    { page: 1, perPage: 10, orderBy: 'createdAt', orderByMode: 'desc' },
    ownerId,
  )

  const emailMessageWithMetrics = listMessages.data.find((msg) => msg.platform === 'email') as any

  expect(emailMessageWithMetrics).toBeDefined()
  expect(emailMessageWithMetrics?.metrics).toBeDefined()

  // Verificar métricas detalhadas
  expect(emailMessageWithMetrics?.metrics?.sentCount).toBe(4) // 4 emails enviados (com sentAt)
  expect(emailMessageWithMetrics?.metrics?.openCount).toBe(2) // 2 emails visualizados (com visualizedAt)
  expect(emailMessageWithMetrics?.metrics?.clickCount).toBe(2) // 2 emails clicados (com clickedAt)
  expect(emailMessageWithMetrics?.metrics?.bounceCount).toBe(3) // 3 emails que falharam (com emailFailedStatus)
  expect(emailMessageWithMetrics?.metrics?.status).toBe('scheduled') // Status deve ser 'scheduled' pois ainda tem 2 emails na fila
})

test('list message with draft status', async () => {
  const services = testServices('list message with draft status')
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
  await services.messages.createMessage(
    {
      name: 'Draft Email Test',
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

  // Não criar nenhuma instância - mensagem em draft
  const listMessages = await services.messages.listMessages(
    { page: 1, perPage: 10, orderBy: 'createdAt', orderByMode: 'desc' },
    ownerId,
  )

  const emailMessageWithMetrics = listMessages.data.find((msg) => msg.platform === 'email') as any

  expect(emailMessageWithMetrics?.metrics?.sentCount).toBe(0)
  expect(emailMessageWithMetrics?.metrics?.openCount).toBe(0)
  expect(emailMessageWithMetrics?.metrics?.clickCount).toBe(0)
  expect(emailMessageWithMetrics?.metrics?.bounceCount).toBe(0)
  expect(emailMessageWithMetrics?.metrics?.status).toBe('draft')
})

test('list message with scheduled status', async () => {
  const services = testServices('list message with scheduled status')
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
      name: 'Scheduled Email Test',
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

  // Criar apenas instâncias agendadas
  await hermesDb
    .insertInto('MessageInstances')
    .values([
      {
        messageId: emailMessage.id,
        leadId: randomUUID(),
        jobId: randomUUID(),
        status: 'queued',
      },
      {
        messageId: emailMessage.id,
        leadId: randomUUID(),
        jobId: randomUUID(),
        status: 'queued',
      },
    ])
    .execute()

  const listMessages = await services.messages.listMessages(
    { page: 1, perPage: 10, orderBy: 'createdAt', orderByMode: 'desc' },
    ownerId,
  )

  const emailMessageWithMetrics = listMessages.data.find((msg) => msg.platform === 'email') as any

  expect(emailMessageWithMetrics?.metrics?.sentCount).toBe(0)
  expect(emailMessageWithMetrics?.metrics?.openCount).toBe(0)
  expect(emailMessageWithMetrics?.metrics?.clickCount).toBe(0)
  expect(emailMessageWithMetrics?.metrics?.bounceCount).toBe(0)
  expect(emailMessageWithMetrics?.metrics?.status).toBe('scheduled')
})
