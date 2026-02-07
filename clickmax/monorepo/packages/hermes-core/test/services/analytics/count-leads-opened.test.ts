import { randomUUID } from 'node:crypto'
import type { MessageInstanceStatus, MessagePlatform } from '@clickmax/models/hermes'
import { describe, expect, it } from 'vitest'
import { crmDb, hermesDb } from '../../util/databases.js'
import { createFakeLeads } from '../../util/leads.js'
import { testSetup } from '../../util/setup.js'

describe('last-opened email service', () => {
  it('should have zero engaged leads because visualized message is old', async () => {
    await using setup = await testSetup(
      'should have zero engaged leads because visualized message is old',
    )
    const ownerId = randomUUID()
    const leads = await createFakeLeads(ownerId)
    const leadsVisualized = await createFakeLeads(ownerId, null, 4)

    await createMessageAndInstance({
      amountOfMessages: 4,
      ownerId,
      leadIds: leads.map((l) => l.id),

      visualizedAt: null,
      sentAt: new Date(),
      status: 'sent',
    })

    await createMessageAndInstance({
      amountOfMessages: 4,
      ownerId,
      leadIds: leadsVisualized.map((l) => l.id),

      visualizedAt: null,
      sentAt: new Date(),
      status: 'sent',
    })

    await createMessageAndInstance({
      amountOfMessages: 1,
      ownerId,
      leadIds: leadsVisualized.map((l) => l.id),
      sentAt: new Date(),
      visualizedAt: new Date('2020-01-01'),
      status: 'visualized',
    })

    const response = await setup.services.analytics.countLeadsOpenedLastNMessagesByLeads(
      ownerId,
      'email',
      3,
    )
    const result = await setup.services.analytics.groupLeadsOpenedLastNMessages(response)
    expect(result.engaged).toBe(0)
    expect(result.total).toBe(14)
    expect(result.rate).toBe(0)
  })

  it('should have engaged leads', async () => {
    await using setup = await testSetup('should have engaged leads')
    const ownerId = randomUUID()
    const leads = await createFakeLeads(ownerId)
    const leadsVisualized = await createFakeLeads(ownerId, null, 4)

    await createMessageAndInstance({
      amountOfMessages: 4,
      ownerId,
      leadIds: leads.map((l) => l.id),
      visualizedAt: null,
      sentAt: new Date(),
      status: 'sent',
    })

    await createMessageAndInstance({
      amountOfMessages: 4,
      ownerId,
      leadIds: leadsVisualized.map((l) => l.id),

      visualizedAt: null,
      sentAt: new Date(),
      status: 'sent',
    })

    await createMessageAndInstance({
      amountOfMessages: 1,
      ownerId,
      leadIds: leadsVisualized.map((l) => l.id),
      sentAt: new Date(),
      visualizedAt: new Date(),
      status: 'visualized',
    })

    const response = await setup.services.analytics.countLeadsOpenedLastNMessagesByLeads(
      ownerId,
      'email',
      3,
    )
    const result = await setup.services.analytics.groupLeadsOpenedLastNMessages(response)
    expect(result.engaged).toBe(4)
    expect(result.total).toBe(14)
    expect(result.rate).toBe(4 / 14)
  })

  it('should have engaged leads filtering by list', async () => {
    await using setup = await testSetup('should have engaged leads filtering by list')
    const ownerId = randomUUID()
    const projectId = randomUUID()

    const list = await crmDb
      .insertInto('Lists')
      .values([
        {
          name: 'list',
          description: 'list',
          ownerId,
          filter: { projects: [projectId] },
        },
      ])
      .returningAll()
      .executeTakeFirstOrThrow()

    const fromOtherLists = await createFakeLeads(ownerId, null, 20)
    const leads = await createFakeLeads(ownerId, projectId, 10)
    const leadsVisualized = await createFakeLeads(ownerId, projectId, 4)

    await createMessageAndInstance({
      amountOfMessages: 10,
      ownerId,
      leadIds: fromOtherLists.map((l) => l.id),
      visualizedAt: new Date(),
      sentAt: new Date(),
      status: 'visualized',
    })

    await createMessageAndInstance({
      amountOfMessages: 4,
      ownerId,
      leadIds: leads.map((l) => l.id),
      visualizedAt: null,
      sentAt: new Date(),
      status: 'sent',
    })

    await createMessageAndInstance({
      amountOfMessages: 4,
      ownerId,
      leadIds: leadsVisualized.map((l) => l.id),

      visualizedAt: null,
      sentAt: new Date(),
      status: 'sent',
    })

    await createMessageAndInstance({
      amountOfMessages: 1,
      ownerId,
      leadIds: leadsVisualized.map((l) => l.id),
      sentAt: new Date(),
      visualizedAt: new Date(),
      status: 'visualized',
    })

    const response = setup.services.analytics.countLeadsOpenedLastNMessagesByLists(
      ownerId,
      'email',
      3,
      [list.id],
    )
    const result = await setup.services.analytics.groupLeadsOpenedLastNMessages(response)

    expect(result.engaged).toBe(4)
    expect(result.total).toBe(14)
    expect(result.rate).toBe(4 / 14)

    const total = await crmDb
      .selectFrom('Leads')
      .where('ownerId', '=', ownerId)
      .select((eb) => eb.fn.countAll().as('count'))
      .executeTakeFirstOrThrow()

    expect(Number(total.count)).toBe(fromOtherLists.length + leads.length + leadsVisualized.length)
  })
})

async function createMessageAndInstance(options: {
  ownerId: string
  leadIds: string[]
  amountOfMessages: number
  visualizedAt: Date | null
  sentAt: Date | null
  status: MessageInstanceStatus
  platform?: MessagePlatform
}) {
  const batch = []

  async function job() {
    const message = await hermesDb
      .insertInto('Messages')
      .values({
        mode: 'broadcast',
        platform: options.platform ?? 'email',
        ownerId: options.ownerId,
        service: 'broadcast',
        name: 'broadcast',
        createdAt: new Date(),
      })
      .returningAll()
      .executeTakeFirstOrThrow()
    await hermesDb
      .insertInto('MessageInstances')
      .values(
        options.leadIds.map((leadId) => ({
          jobId: randomUUID(),
          leadId: leadId,
          messageId: message.id,
          status: options.status,
          visualizedAt: options.visualizedAt,
          sentAt: options.sentAt,
        })),
      )
      .execute()
  }

  for (let i = 0; i < options.amountOfMessages; i++) {
    batch.push(job())
  }

  await Promise.all(batch)
}
