import { randomUUID } from 'node:crypto'
import { assert, describe, expect, test } from 'vitest'
import { createServices } from '../../services.js'
import {
  apiDb,
  crmDb,
  flowsDb,
  funnelsDb,
  hermesDb,
  productsDb,
} from '../../util/test/databases.js'

describe('flows metrics', () => {
  test('should get metrics', async () => {
    const services = createServices(flowsDb, apiDb, crmDb, hermesDb, productsDb, funnelsDb)

    const { id: ownerId } = await apiDb
      .insertInto('Users')
      .values({
        email: 'paulo.santana@bilhon.tech',
        firstName: 'Paulo',
        lastName: 'Santana',
        password: '',
        id: randomUUID(),
      })
      .returning('id')
      .executeTakeFirstOrThrow()

    const flow = await services.flows.createFlow(
      {
        name: 'flow test',
        projectId: randomUUID(),
      },
      ownerId,
    )

    const positionId = randomUUID()
    const postmarkId = 123456
    const phoneNumber = '123456789'

    const [whatsappInstance] = await Promise.all([
      hermesDb
        .insertInto('WhatsAppInstances')
        .values({
          credentials: { zApiSecurityToken: '', zApiToken: '' },
          instanceZid: randomUUID(),
          ownerId,
        })
        .returning('id')
        .executeTakeFirstOrThrow(),

      flowsDb
        .insertInto('FlowsStep')
        .values({
          id: positionId,
          flowId: flow.id,
          type: 'action',
        })
        .execute(),

      flowsDb
        .insertInto('FlowInstances')
        .values([
          {
            flowId: flow.id,
            ownerId,
            status: 'queued',
            positionId,
            createdAt: new Date(),
            state: {},
          },
          {
            flowId: flow.id,
            ownerId,
            status: 'failed',
            positionId,
            createdAt: new Date(),
            state: {},
          },
          {
            flowId: flow.id,
            ownerId,
            status: 'failed',
            positionId,
            createdAt: new Date(),
            state: {},
          },
        ])
        .execute(),

      apiDb
        .insertInto('Domains')
        .values({
          postmarkVerified: true,
          postmarkDomainId: postmarkId,
          id: randomUUID(),
          ownerId,
          name: 'example.com',
          origin: 'https://example.com',
          status: 'active',
        })
        .executeTakeFirstOrThrow(),
      hermesDb
        .insertInto('EmailSenderSignatures')
        .values({
          confirmed: true,
          emailAddress: 'paulo.santana@bilhon.tech',
          ownerId,
          postmarkId,
          name: 'Paulo Santana',
          domain: 'example.com',
        })
        .execute(),
      hermesDb
        .insertInto('EmailSenderSignatures')
        .values({
          confirmed: true,
          emailAddress: 'paulo.santana2@bilhon.tech',
          ownerId,
          postmarkId,
          name: 'Paulo Santana',
          domain: 'example.com',
        })
        .execute(),
    ])

    const whatsappAllocation = await hermesDb
      .insertInto('WhatsAppInstanceAllocations')
      .values({
        instanceId: whatsappInstance.id,
        ownerId,
        phoneNumber,
      })
      .returning('id')
      .executeTakeFirstOrThrow()

    const metrics = await services.flows.getFlowsDashboardMetrics(ownerId)
    expect(metrics.executions.failed).toBe(2)
    expect(metrics.executions.queued).toBe(1)
    expect(metrics.flows.draft).toBe(1)

    expect(metrics.whatsapp.length).toBe(1)
    const [whatsappMetric] = metrics.whatsapp
    assert(whatsappMetric)
    expect(whatsappMetric.phoneNumber).toEqual(phoneNumber)
    expect(whatsappMetric.instanceId).toEqual(whatsappInstance.id)
    expect(whatsappMetric.allocationId).toEqual(whatsappAllocation.id)

    expect(metrics.domains.length).toBe(1)
    const [domainMetric] = metrics.domains
    assert(domainMetric)
    expect(domainMetric.postmarkDomainId).toEqual(postmarkId)
    expect(domainMetric.emailSenderSignatures.length).toBe(2)

    for (const signature of domainMetric.emailSenderSignatures) {
      expect(signature.confirmed).toBe(true)
      expect(
        ['paulo.santana2@bilhon.tech', 'paulo.santana@bilhon.tech'].includes(
          signature.emailAddress,
        ),
      ).toBeTruthy()
    }
  })
})
