import { randomUUID } from 'node:crypto'
import type {
  EmailFailedStatus,
  MessageInstanceStatus,
  MessagePlatform,
} from '@clickmax/models/hermes'
import { describe, expect, test } from 'vitest'
import { crmDb, hermesDb } from '../../util/databases.js'
import { createFakeLeads } from '../../util/leads.js'
import { testSetup } from '../../util/setup.js'

describe('metrifyMessagesByLeads ', () => {
  test('metrifyMessagesByLeads', async () => {
    await using setup = await testSetup('metrifyMessagesByLeads')
    const ownerId = randomUUID()
    const otherOwnerId = randomUUID()

    for (const platform of ['email', 'whatsapp'] as const) {
      const amountOfMessages = platform === 'email' ? 10 : 6

      for (let i = 0; i < amountOfMessages; i++) {
        /**
         * Ensure that filter by owner is working by creating messages for other owner
         */
        await createMessageWith({
          platform,
          failedAt: new Date(),
          status: 'failed',
          emailFailedStatus: 'HardBounce',
          ownerId: otherOwnerId,
          visualizedAt: null,
          leadId: randomUUID(),
        })
      }
    }

    for (const platform of ['email', 'whatsapp'] as const) {
      const amountOfMessages = platform === 'email' ? 10 : 6

      for (let i = 0; i < amountOfMessages; i++) {
        for (const emailFailedStatus of ['HardBounce', 'SoftBounce', 'SpamNotification'] as const) {
          await createMessageWith({
            platform,
            failedAt: new Date(),
            emailFailedStatus: i % 2 === 0 ? emailFailedStatus : null,
            status: i % 2 === 0 ? 'failed' : 'visualized',
            ownerId,
            visualizedAt: i % 2 === 0 ? null : new Date(),
            leadId: randomUUID(),
          })
        }
      }
    }

    const databaseMessages = await hermesDb
      .selectFrom('MessageInstances')
      .innerJoin('Messages', 'Messages.id', 'MessageInstances.messageId')
      .select(['Messages.id', 'platform'])
      .where('Messages.ownerId', '=', ownerId)
      .orderBy('Messages.platform', 'desc')
      .execute()

    expect(databaseMessages).toHaveLength(48)
    expect(databaseMessages.filter((r) => r.platform === 'whatsapp')).toHaveLength(18)
    expect(databaseMessages.filter((r) => r.platform === 'email')).toHaveLength(30)

    const response = await setup.services.analytics.metrifyMessagesByLeads(ownerId, {}, false)
    const result = await setup.services.analytics.groupMessagesMetrics(response, false)
    expect(result?.email?.total).toBe(30)
    expect(result?.email?.failed?.count).toBe(15)
    expect(result?.email?.visualized?.count).toBe(15)
    expect(result?.whatsapp?.total).toBe(18)
    expect(result?.whatsapp?.failed?.count).toBe(9)
    expect(result?.whatsapp?.visualized?.count).toBe(9)
  })
  test('with groupByLead option', async () => {
    await using setup = await testSetup('groupByLead option')
    const ownerId = randomUUID()
    const projectId1 = randomUUID()

    const [list1] = await crmDb
      .insertInto('Lists')
      .values([
        {
          name: 'list',
          description: 'list',
          ownerId,
          filter: { projects: [projectId1] },
        },
      ])
      .returningAll()
      .execute()

    if (!list1) {
      expect(list1).toBeDefined()
      return
    }

    const leads1 = await createFakeLeads(ownerId, projectId1, 10)

    for (const leadId of leads1.map((l) => l.id!)) {
      for (const platform of ['email', 'whatsapp'] as const) {
        const amountOfMessages = platform === 'email' ? 10 : 6

        for (let i = 0; i < amountOfMessages; i++) {
          await createMessageWith({
            platform,
            failedAt: new Date(),
            status: i % 2 === 0 ? 'failed' : 'visualized',
            emailFailedStatus: i % 2 === 0 ? 'HardBounce' : null,
            ownerId,
            visualizedAt: i % 2 === 0 ? null : new Date(),
            leadId: leadId,
          })
        }
      }
    }

    const leadIds = leads1.map((l) => l.id!)
    const response = setup.services.analytics.metrifyMessagesByLeads(ownerId, {}, true, leadIds)
    const groupedResult = await setup.services.analytics.groupMessagesMetrics(response, true)

    for (const [leadId, result] of Object.entries(groupedResult)) {
      expect(leadIds).toContain(leadId)
      expect(result.email?.total).toBe(10)
      expect(result.email?.failed?.count).toBe(5)
      expect(result.email?.visualized?.count).toBe(5)
      expect(result.whatsapp?.total).toBe(6)
      expect(result.whatsapp?.failed?.count).toBe(3)
      expect(result.whatsapp?.visualized?.count).toBe(3)
    }
  })
  test('metrics preview', async () => {
    await using setup = await testSetup('metrics preview')
    const ownerId = randomUUID()
    const projectId1 = randomUUID()
    const projectId2 = randomUUID()

    const [list1, list2] = await crmDb
      .insertInto('Lists')
      .values([
        {
          name: 'list',
          description: 'list',
          ownerId,
          filter: { projects: [projectId1] },
        },
        {
          name: 'list2',
          description: 'list2',
          ownerId,
          filter: { projects: [projectId2] },
        },
      ])
      .returningAll()
      .execute()

    if (!list1 || !list2) {
      expect(list1).toBeDefined()
      expect(list2).toBeDefined()
      return
    }

    const leads1 = await createFakeLeads(ownerId, projectId1, 1)
    const leads2 = await createFakeLeads(ownerId, projectId2, 1)

    for (const platform of ['email', 'whatsapp'] as const) {
      const amountOfMessages = platform === 'email' ? 10 : 6

      for (let i = 0; i < amountOfMessages; i++) {
        await createMessageWith({
          platform,
          failedAt: new Date(),
          status: i % 2 === 0 ? 'failed' : 'visualized',
          emailFailedStatus: i % 2 === 0 ? 'HardBounce' : null,
          ownerId,
          visualizedAt: i % 2 === 0 ? null : new Date(),
          leadId: leads1[0]!.id!,
        })
      }
    }
    for (const platform of ['email', 'whatsapp'] as const) {
      const amountOfMessages = platform === 'email' ? 8 : 4

      for (let i = 0; i < amountOfMessages; i++) {
        await createMessageWith({
          platform,
          failedAt: new Date(),
          status: i % 2 === 0 ? 'failed' : 'visualized',
          emailFailedStatus: i % 2 === 0 ? 'HardBounce' : null,
          ownerId,
          visualizedAt: i % 2 === 0 ? null : new Date(),
          leadId: leads2[0]!.id!,
        })
      }
    }

    const databaseMessages = await hermesDb
      .selectFrom('MessageInstances')
      .innerJoin('Messages', 'Messages.id', 'MessageInstances.messageId')
      .select(['Messages.id', 'platform'])
      .where('Messages.ownerId', '=', ownerId)
      .orderBy('Messages.platform', 'desc')
      .execute()

    expect(databaseMessages).toHaveLength(28)
    expect(databaseMessages.filter((r) => r.platform === 'whatsapp')).toHaveLength(10)
    expect(databaseMessages.filter((r) => r.platform === 'email')).toHaveLength(18)

    const result = await setup.services.analytics.loadMessageMetricsPreviewByListIds(
      ownerId,
      [list1!.id, list2!.id],
      {},
    )

    expect(result[list1.id]?.email?.total).toBe(10)
    expect(result[list1.id]?.email?.HardBounce?.count).toBe(5)
    expect(result[list1.id]?.email?.visualized?.count).toBe(5)
    expect(result[list1.id]?.whatsapp?.total).toBe(6)
    expect(result[list1.id]?.whatsapp?.HardBounce?.count).toBe(3)
    expect(result[list1.id]?.whatsapp?.visualized?.count).toBe(3)

    expect(result[list2.id]?.email?.total).toBe(8)
    expect(result[list2.id]?.email?.HardBounce?.count).toBe(4)
    expect(result[list2.id]?.email?.visualized?.count).toBe(4)
    expect(result[list2.id]?.whatsapp?.total).toBe(4)
    expect(result[list2.id]?.whatsapp?.HardBounce?.count).toBe(2)
    expect(result[list2.id]?.whatsapp?.visualized?.count).toBe(2)
  })
  test('metrifyMessagesByLeads by list', async () => {
    await using setup = await testSetup('metrifyMessagesByLeads by list')
    const ownerId = randomUUID()
    const otherOwnerId = randomUUID()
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

    const leads = await createFakeLeads(ownerId, projectId, 1)

    for (const platform of ['email', 'whatsapp'] as const) {
      const amountOfMessages = platform === 'email' ? 10 : 6

      for (let i = 0; i < amountOfMessages; i++) {
        /**
         * Ensure that filter by owner is working by creating messages for other owner
         */
        await createMessageWith({
          platform,
          failedAt: new Date(),
          status: 'failed',
          emailFailedStatus: 'HardBounce',
          ownerId: otherOwnerId,
          visualizedAt: null,
          leadId: randomUUID(),
        })
      }
    }

    for (const platform of ['email', 'whatsapp'] as const) {
      const amountOfMessages = platform === 'email' ? 10 : 6

      for (let i = 0; i < amountOfMessages; i++) {
        await createMessageWith({
          platform,
          failedAt: new Date(),
          status: i % 2 === 0 ? 'failed' : 'visualized',
          emailFailedStatus: i % 2 === 0 ? 'HardBounce' : null,
          ownerId,
          visualizedAt: i % 2 === 0 ? null : new Date(),
          leadId: leads[0]!.id!,
        })
      }
    }

    const databaseMessages = await hermesDb
      .selectFrom('MessageInstances')
      .innerJoin('Messages', 'Messages.id', 'MessageInstances.messageId')
      .select(['Messages.id', 'platform'])
      .where('Messages.ownerId', '=', ownerId)
      .orderBy('Messages.platform', 'desc')
      .execute()

    expect(databaseMessages).toHaveLength(16)
    expect(databaseMessages.filter((r) => r.platform === 'whatsapp')).toHaveLength(6)
    expect(databaseMessages.filter((r) => r.platform === 'email')).toHaveLength(10)

    const response = setup.services.analytics.metrifyMessagesByLists(ownerId, [list.id], {}, false)
    const result = await setup.services.analytics.groupMessagesMetrics(response, false)
    expect(result.email?.total).toBe(10)
    expect(result?.email?.failed?.count).toBe(5)
    expect(result?.email?.visualized?.count).toBe(5)
    expect(result?.whatsapp?.total).toBe(6)
    expect(result?.whatsapp?.failed?.count).toBe(3)
    expect(result?.whatsapp?.visualized?.count).toBe(3)
  })
  test('using date filters', async () => {
    await using setup = await testSetup('using date filters')
    const ownerId = randomUUID()
    const otherOwnerId = randomUUID()

    for (const platform of ['email', 'whatsapp'] as const) {
      const amountOfMessages = platform === 'email' ? 10 : 6

      for (let i = 0; i < amountOfMessages; i++) {
        /**
         * Ensure that filter by owner is working by creating messages for other owner
         */
        await createMessageWith({
          platform,
          failedAt: new Date(),
          queuedAt: new Date('2023-01-01'),
          emailFailedStatus: 'HardBounce',
          status: 'failed',
          ownerId: otherOwnerId,
          visualizedAt: null,
          leadId: randomUUID(),
        })
      }
    }

    for (const platform of ['email', 'whatsapp'] as const) {
      const amountOfMessages = platform === 'email' ? 10 : 6

      for (let i = 0; i < amountOfMessages; i++) {
        await createMessageWith({
          platform,
          // QUEUED_AT não da match no filtro de data
          queuedAt: new Date(),
          failedAt: new Date(),
          status: i % 2 === 0 ? 'failed' : 'visualized',
          emailFailedStatus: i % 2 === 0 ? 'HardBounce' : null,
          ownerId,
          visualizedAt: i % 2 === 0 ? null : new Date(),
          leadId: randomUUID(),
        })
      }
    }

    await createMessageWith({
      platform: 'email',
      queuedAt: new Date('2023-01-01'),
      failedAt: new Date(),
      status: 'visualized',
      emailFailedStatus: null,
      ownerId,
      visualizedAt: new Date(),
      leadId: randomUUID(),
    })

    const databaseMessages = await hermesDb
      .selectFrom('MessageInstances')
      .innerJoin('Messages', 'Messages.id', 'MessageInstances.messageId')
      .select(['Messages.id', 'platform'])
      .where('Messages.ownerId', '=', ownerId)
      .orderBy('Messages.platform', 'desc')
      .execute()

    expect(databaseMessages).toHaveLength(17)
    expect(databaseMessages.filter((r) => r.platform === 'whatsapp')).toHaveLength(6)
    expect(databaseMessages.filter((r) => r.platform === 'email')).toHaveLength(11)

    const response = setup.services.analytics.metrifyMessagesByLeads(
      ownerId,
      {
        endDate: new Date('2024-01-01'),
        startDate: new Date('2020-01-01'),
      },
      false,
    )

    const result = await setup.services.analytics.groupMessagesMetrics(response, false)
    expect(result?.email?.total).toBe(1)
    expect(result?.email?.visualized?.count).toBe(1)
    expect(result?.email?.visualized?.rate).toBe(1)
    expect(result.whatsapp).toBeUndefined()
    expect(result.telegram).toBeUndefined()
  })
})

async function createMessageWith(options: {
  platform: MessagePlatform
  status: MessageInstanceStatus
  failedAt: Date | null
  emailFailedStatus: EmailFailedStatus | null
  visualizedAt: Date | null

  queuedAt?: Date | null
  ownerId: string
  leadId: string
}) {
  const message = await hermesDb
    .insertInto('Messages')
    .values({
      mode: 'broadcast',
      platform: options.platform,
      ownerId: options.ownerId,
      service: 'broadcast',
      name: 'broadcast',
    })
    .returning('id')
    .executeTakeFirstOrThrow()

  await hermesDb
    .insertInto('MessageInstances')
    .values({
      jobId: randomUUID(),
      leadId: options.leadId,
      messageId: message.id,
      emailFailedStatus: options.emailFailedStatus,
      status: options.status,
      queuedAt: options.queuedAt,
      failedAt: options.failedAt,
      visualizedAt: options.visualizedAt,
    })
    .execute()
}
