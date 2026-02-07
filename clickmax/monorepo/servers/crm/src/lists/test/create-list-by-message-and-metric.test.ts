import { randomUUID } from 'node:crypto'
import { describe, expect, test } from 'vitest'
import { createServices } from '../../services.js'
import {
  apiDb,
  clickhouseDb,
  crmDb,
  db,
  flowsDb,
  funnelsDb,
  hermesDb,
  paymentsDb,
  productsDb,
} from '../../util/tests/databases.js'
import { createFakeLeads } from '../../util/tests/leads.js'

describe('create list by message and metric', () => {
  test('should create a list by messageId and metric', async () => {
    const services = createServices(
      db,
      crmDb,
      apiDb,
      productsDb,
      hermesDb,
      paymentsDb,
      clickhouseDb,
      flowsDb,
      funnelsDb,
    )

    const ownerId = randomUUID()

    // Criar uma assinatura de email válida primeiro
    const emailSenderSignature = await db
      .insertInto('hermes.EmailSenderSignatures')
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
    const emailMessage = await db
      .insertInto('hermes.Messages')
      .values({
        name: 'Test Email Message',
        mode: 'individual',
        platform: 'email',
        service: 'broadcast',
        emailStreamType: 'broadcasts',
        emailSubject: 'Test Subject',
        emailSenderSignatureId: emailSenderSignature.id,
        leadIds: [],
        listIds: [],
        ownerId,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const leads = await createFakeLeads(ownerId, null, 2)

    const lead1 = leads[0]!.id
    const lead2 = leads[1]!.id

    // Criar algumas instâncias de mensagem para simular métricas
    await db
      .insertInto('hermes.MessageInstances')
      .values([
        {
          messageId: emailMessage.id,
          leadId: lead1!,
          jobId: randomUUID(),
          status: 'sent',
          sentAt: new Date(),
        },
        {
          messageId: emailMessage.id,
          leadId: lead1!,
          jobId: randomUUID(),
          status: 'visualized',
          sentAt: new Date(),
          visualizedAt: new Date(),
          clickedAt: new Date(),
        },
        {
          messageId: emailMessage.id,
          leadId: lead1!,
          jobId: randomUUID(),
          status: 'visualized',
          sentAt: new Date(),
          visualizedAt: new Date(),
          clickedAt: new Date(),
        },
        {
          messageId: emailMessage.id,
          leadId: lead1!,
          jobId: randomUUID(),
          status: 'visualized',
          sentAt: new Date(),
          visualizedAt: new Date(),
          clickedAt: new Date(),
        },
        {
          messageId: emailMessage.id,
          leadId: lead2!,
          jobId: randomUUID(),
          status: 'visualized',
          sentAt: new Date(),
          visualizedAt: new Date(),
        },
        {
          messageId: emailMessage.id,
          leadId: lead1!,
          jobId: randomUUID(),
          status: 'failed',
          emailFailedStatus: 'HardBounce',
          failedAt: new Date(),
        },
        {
          messageId: emailMessage.id,
          leadId: lead1!,
          jobId: randomUUID(),
          status: 'failed',
          emailFailedStatus: 'HardBounce',
          failedAt: new Date(),
        },
      ])
      .execute()

    const listName = `list-${randomUUID()}`
    const tagName = `tag-${randomUUID()}`

    const createdList = await services.lists.createListByMessageAndMetric(ownerId, {
      messageId: emailMessage.id,
      metric: 'recipients',
      name: listName,
      tag: tagName,
    })

    expect(createdList.listId).toBeDefined()

    const appliedTags = await db
      .selectFrom('crm.AppliedTags')
      .innerJoin('crm.Tags', 'crm.Tags.id', 'crm.AppliedTags.tagId')
      .where('crm.Tags.name', '=', tagName)
      .where('crm.Tags.ownerId', '=', ownerId)
      .select(['crm.Tags.id', 'crm.Tags.name'])
      .execute()

    const list = await db
      .selectFrom('crm.Lists')
      .where('ownerId', '=', ownerId)
      .select(['name', 'filter'])
      .executeTakeFirstOrThrow()

    expect(list.name).toBe(listName)
    expect(appliedTags[0]!.id).toBe(list.filter.tags![0])
    expect(appliedTags[1]!.id).toBe(list.filter.tags![0])
    expect(appliedTags).toHaveLength(2)
  })
})
