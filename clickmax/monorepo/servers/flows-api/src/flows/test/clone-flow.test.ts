import { randomUUID } from 'node:crypto'
import { TestUserHeader } from '@clickmax/auth'
import { nanoid } from 'nanoid'
import { describe, expect, test } from 'vitest'
import { createServices } from '../../services.js'
import {
  apiDb,
  crmDb,
  flowsDb,
  funnelsDb,
  hermesDb,
  productsDb,
} from '../../util/test/databases.js'
import { createTestFastifyInstance } from '../../util/test/fastify.js'

describe('Flow cloning', () => {
  test('should be able to clone a simple flow', async () => {
    const services = createServices(flowsDb, apiDb, crmDb, hermesDb, productsDb, funnelsDb)

    const ownerId = randomUUID()

    const flow = await services.flows.createFlow(
      {
        name: 'flow test',
        projectId: randomUUID(),
      },
      ownerId,
    )

    const clonedFlow = await services.flows.cloneFlow(flow.id, ownerId)

    expect(clonedFlow.id).toBeDefined()
    expect(clonedFlow.id).not.toEqual(flow.id)
    expect(clonedFlow.name).toBe('flow test (1)')
    expect(clonedFlow.importedId).toBe(null)
  })

  test('modeMeta should be null after clone flow', async () => {
    const services = createServices(flowsDb, apiDb, crmDb, hermesDb, productsDb, funnelsDb)

    const ownerId = randomUUID()

    const flow = await services.flows.createFlow(
      {
        name: 'flow test',
        projectId: randomUUID(),
      },
      ownerId,
    )

    const lockedFlow = await flowsDb
      .updateTable('Flows')
      .set('modeMeta', { locked: true })
      .where('id', '=', flow.id)
      .returningAll()
      .executeTakeFirstOrThrow()

    expect(lockedFlow.modeMeta).toStrictEqual({ locked: true })
    const clonedFlow = await services.flows.cloneFlow(lockedFlow.id, ownerId)

    expect(clonedFlow.id).toBeDefined()
    expect(clonedFlow.id).not.toEqual(flow.id)
    expect(clonedFlow.name).toBe('flow test (1)')
    expect(clonedFlow.importedId).toBe(null)
    expect(clonedFlow.modeMeta).toBeNull()
  })

  test('should be able to clone a flow with steps', async () => {
    await using app = await createTestFastifyInstance()

    const ownerId = randomUUID()
    const projectId = randomUUID()

    const flow = await app.apiServices.flows.createFlow(
      {
        name: 'flow test',
        projectId,
      },
      ownerId,
    )

    const step1Id = randomUUID()
    const step2Id = randomUUID()
    const stepTrueId = randomUUID()
    const stepFalseId = randomUUID()
    const leftStepId = randomUUID()
    const sequenceId = randomUUID()
    const childId1 = randomUUID()
    const childId2 = randomUUID()
    const postSequenceId = randomUUID()
    const stepButtonId = randomUUID()
    const button1Id = nanoid(16)
    const step3Id = randomUUID()
    const step4Id = randomUUID()

    const allIds = [
      step1Id,
      step2Id,
      stepTrueId,
      stepFalseId,
      leftStepId,
      sequenceId,
      childId1,
      childId2,
      postSequenceId,
      stepButtonId,
      button1Id,
      step3Id,
      step4Id,
    ]

    const updated = await app.engine.editFlow(
      flow,
      {
        startStepId: step1Id,
        steps: [
          {
            id: step1Id,
            type: 'debug',
            target: step2Id,
          },
          {
            id: step2Id,
            type: 'timeout',
            input: {
              when: 1, // 1 hour
            },
            target: {
              true: stepTrueId,
              false: stepFalseId,
            },
          },
          {
            id: stepTrueId,
            type: 'debug',
            input: { info: 'stepTrueId' },
            target: sequenceId,
          },
          {
            id: sequenceId,
            type: 'sequence',
            input: {
              stepIds: [childId1, childId2],
            },
            target: childId1,
          },
          {
            id: childId1,
            type: 'debug',
            input: { info: 'childId1' },
            target: childId2,
          },
          {
            id: childId2,
            type: 'debug',
            input: { info: 'childId2' },
            target: postSequenceId,
          },
          {
            id: postSequenceId,
            input: { info: 'postSequenceId' },
            type: 'debug',
          },
          {
            id: stepFalseId,
            input: { info: 'stepFalseId' },
            type: 'debug',
          },
          {
            id: leftStepId,
            input: { info: 'leftStepId' },
            type: 'debug',
            target: stepButtonId,
          },
          {
            id: stepButtonId,
            type: 'send_message',
            input: {
              type: 'whatsapp',
              callback: true,
              message: {
                type: 'button',
                content: 'olá',
                buttons: [{ id: button1Id, label: 'clique aqui' }],
              },
            },
            target: { [button1Id]: step3Id, default: step4Id },
          },
          {
            id: step3Id,
            type: 'debug',
            input: { info: 'stepButtonTarget' },
          },
          {
            id: step4Id,
            type: 'debug',
            input: { info: 'stepButtonDefaultTarget' },
          },
        ],
      },

      flow.id,
      ownerId,
    )

    const clonedFlow = await app.apiServices.flows.cloneFlow(updated.flow.id, ownerId)

    const originalJsonFlow = JSON.stringify(updated)
    const clonedJsonFlow = JSON.stringify(clonedFlow)

    for (const id of allIds) {
      expect(originalJsonFlow.includes(id)).toBe(true)
      expect(clonedJsonFlow.includes(id)).toBe(false)
    }

    expect(clonedFlow.id).toBeDefined()
    expect(clonedFlow.name).toBe('flow test (1)')
    expect(clonedFlow.steps.length).toBe(12)
    expect(clonedFlow.steps[0]!.id).not.toBe(updated.steps[0]!.id)
  })

  test('cloned flow goes back to draft stage', async () => {
    await using app = await createTestFastifyInstance()

    const ownerId = randomUUID()
    const projectId = randomUUID()

    const flow = await app.apiServices.flows.createFlow(
      {
        name: 'flow test',
        projectId,
      },
      ownerId,
    )

    expect(flow.importedId).toBeNull()

    const stepId = randomUUID()

    await app.engine.editFlow(
      flow,
      {
        startStepId: stepId,
        steps: [
          {
            id: stepId,
            type: 'trigger',
            input: {
              type: 'event',
            },
            triggerEvent: 'crm.lead.created.v1',
            triggerEventMatch: { ownerId },
          },
        ],
      },
      flow.id,
      ownerId,
    )

    const headers = {
      [TestUserHeader]: ownerId,
    }

    const activateResponse = await app
      .inject()
      .post(`/engine/flows/${flow.id}/activate`)
      .headers(headers)

    expect(activateResponse.statusCode).toBe(200)

    const activeFlow = await app.apiServices.flows.getFlowById(flow.id, ownerId, null)

    expect(activeFlow.mode).toBe('active')

    const clonedFlow = await app.apiServices.flows.cloneFlow(flow.id, ownerId)

    expect(clonedFlow.mode).toBe('draft')

    const closeResponse = await app.inject().post(`/engine/flows/${flow.id}/close`).headers(headers)

    expect(closeResponse.statusCode).toBe(200)

    const archiveResponse = await app
      .inject()
      .post(`/engine/flows/${flow.id}/archive`)
      .headers(headers)

    expect(archiveResponse.statusCode).toBe(200)
  })
})
