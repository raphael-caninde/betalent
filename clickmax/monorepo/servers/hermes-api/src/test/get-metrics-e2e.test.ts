import { randomUUID } from 'node:crypto'
import { TestUserHeader } from '@clickmax/auth'
import type { MessageMetricsOutputSchema } from '@clickmax/hermes-core'
import type { MessageInstanceStatus, MessagePlatform } from '@clickmax/models/hermes'
import { describe, expect, test } from 'vitest'
import { createFakeLeads } from '../util/test/create-fake-leads.js'
import { crmDb, hermesDb } from '../util/test/databases.js'
import { createTestFastifyInstance } from '../util/test/fastify.js'

describe('metrics e2e', () => {
  test('metrifyMessagesByLeads e2e', async () => {
    await using app = await createTestFastifyInstance()
    const ownerId = randomUUID()

    for (const platform of ['email', 'whatsapp'] as const) {
      const amountOfMessages = platform === 'email' ? 10 : 6

      for (let i = 0; i < amountOfMessages; i++) {
        await createMessageWith({
          platform,
          failedAt: new Date(),
          status: i % 2 === 0 ? 'failed' : 'visualized',
          ownerId,
          visualizedAt: i % 2 === 0 ? null : new Date(),
          leadId: randomUUID(),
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

    const response = await app.inject({
      method: 'POST',
      url: '/metrics/messages',
      body: {
        filter: {},
      },
      headers: {
        [TestUserHeader]: ownerId,
      },
    })
    const result = await response.json()
    expect(result?.email?.total).toBe(10)
    expect(result?.email?.failed?.count).toBe(5)
    expect(result?.email?.visualized?.count).toBe(5)
    expect(result?.whatsapp?.total).toBe(6)
    expect(result?.whatsapp?.failed?.count).toBe(3)
    expect(result?.whatsapp?.visualized?.count).toBe(3)
  })

  test('with groupByLead option', async () => {
    await using app = await createTestFastifyInstance()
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

    const leads = await createFakeLeads(ownerId, projectId1, 10)
    const leadIds = leads.map((l) => l.id)

    for (const platform of ['email', 'whatsapp'] as const) {
      const amountOfMessages = platform === 'email' ? 10 : 6

      for (let i = 0; i < amountOfMessages; i++) {
        await createMessageWith({
          platform,
          failedAt: new Date(),
          status: i % 2 === 0 ? 'failed' : 'visualized',
          ownerId,
          visualizedAt: i % 2 === 0 ? null : new Date(),
          leadId: leadIds[0]!,
        })
      }
    }

    const response = await app.inject({
      method: 'POST',
      url: '/metrics/messages/lists-preview',
      body: {
        listIds: [list1.id],
        filter: {},
      },
      headers: {
        [TestUserHeader]: ownerId,
      },
    })
    const groupedResult: Record<string, MessageMetricsOutputSchema> = await response.json()

    for (const [listId, result] of Object.entries(groupedResult)) {
      expect(list1.id).toBe(listId)
      expect(result.email!.total!).toBe(10)
      expect(result.email?.failed?.count).toBe(5)
      expect(result?.email?.visualized?.count).toBe(5)
      expect(result?.whatsapp?.total).toBe(6)
      expect(result?.whatsapp?.failed?.count).toBe(3)
      expect(result?.whatsapp?.visualized?.count).toBe(3)
    }
  })
})
async function createMessageWith(options: {
  platform: MessagePlatform
  status: MessageInstanceStatus
  failedAt: Date | null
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
      status: options.status,
      queuedAt: options.queuedAt,
      failedAt: options.failedAt,
      visualizedAt: options.visualizedAt,
    })
    .execute()
}
